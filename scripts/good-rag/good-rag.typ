#let sequence = [a _b_].func()
#let space = [ ].func()
#let symbol = [~].func()
#let styled = text(red)[a].func()
#let wrappers = (strong, emph, underline, strike, link, highlight, sub, super)
#let blocks = (parbreak, heading, list, list.item, enum, enum.item, terms, terms.item, figure, align, block, pagebreak, table, grid, image)

#let ends-paragraph(node) = {
  let kind = node.func()
  if kind == sequence { node.children.any(ends-paragraph) }
  else if kind == styled { ends-paragraph(node.child) }
  else { kind in blocks or (kind in (raw, math.equation, quote) and node.at("block", default: false)) }
}

// The text of a paragraph, with U+FFFC for maths and code, or none if it holds something only Typst can set.
#let characters(node) = {
  let kind = node.func()
  if kind == text or kind == symbol { node.text }
  else if kind == space { " " }
  else if kind == smartquote { if node.at("double", default: true) { "\"" } else { "'" } }
  else if kind == raw or kind == math.equation { "\u{fffc}" }
  else if kind == sequence {
    let parts = node.children.map(characters)
    if none in parts { none } else { parts.join("") }
  } else if kind in wrappers { characters(node.body) }
}

// Characters start to end of a paragraph, keeping its bold, links and so on.
#let cut(node, start, end) = {
  let kind = node.func()
  if kind == sequence {
    let at = 0
    for child in node.children {
      let size = characters(child).codepoints().len()
      if at < end and at + size > start { cut(child, calc.max(0, start - at), calc.min(size, end - at)) }
      at += size
    }
  } else if kind == raw or kind == math.equation { text(tracking: 0pt, spacing: 100%, node) }
  else if kind in wrappers {
    let (body, ..rest) = node.fields()
    let _ = rest.remove("label", default: none)
    if kind == link { link(rest.dest, cut(body, start, end)) } else { kind(..rest, cut(body, start, end)) }
  } else if kind == text or kind == symbol { text(node.text.codepoints().slice(start, end).join()) }
  else { node }
}

// Where each word starts and ends. "one-click" may also break after its hyphen.
#let pieces(all) = {
  let letter = regex("^\p{L}$")
  let start = 0
  for (i, c) in all.enumerate() {
    if c == " " {
      if i > start { ((start, i),) }
      start = i + 1
    } else if c in ("-", "\u{2010}") and i > start and i + 1 < all.len() and all.at(i - 1).contains(letter) and all.at(i + 1).contains(letter) {
      ((start, i + 1),)
      start = i + 1
    }
  }
  if all.len() > start { ((start, all.len()),) }
}

#let report(node, all) = context [#metadata((
  text: all,
  size: text.size / 1pt,
  space: (measure[a~].width - measure[a].width) / 1pt,
  pieces: pieces(all.codepoints()).map(((start, end)) => (start, end, measure(cut(node, start, end)).width / 1pt)),
)) <good-rag>]

#let place-lines(node, lines, width) = context {
  let set-lines = lines.map(((start, end, tracking, spacing)) => text(tracking: tracking * 1pt, spacing: 100% + spacing * 1pt, cut(node, start, end)))
  if set-lines.all(line => measure(line).width <= width) { set-lines.join(linebreak()) } else { node }
}

#let walk(body, index, plans, width) = {
  let out = ()
  let run = ()
  let children = if body.func() == sequence { body.children } else { (body,) }
  for child in children + (none,) {
    if child != none and not ends-paragraph(child) {
      run.push(child)
      continue
    }
    if run.len() > 0 {
      let node = run.join()
      let all = characters(node)
      if all == none or all.trim() == "" { out.push(node) }
      else {
        if plans == none { out.push(report(node, all)) }
        else if plans.at(index) == none { out.push(node) }
        else { out.push(place-lines(node, plans.at(index), width)) }
        index += 1
      }
      run = ()
    }
    if child == none { break }
    let kind = child.func()
    if kind == sequence or kind == styled {
      let inner = walk(if kind == styled { child.child } else { child }, index, plans, width)
      out.push(if kind == styled { styled(inner.body, child.styles) } else { inner.body })
      index = inner.index
    } else { out.push(child) }
  }
  (body: out.join(), index: index)
}

// Without plans, reports the width of every word. With them, sets each paragraph's lines as planned.
#let good-rag(body, plans: none, width: none) = walk(body, 0, plans, width).body
