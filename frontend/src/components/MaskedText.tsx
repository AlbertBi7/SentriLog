interface MaskedTextProps {
  text: string
}

export default function MaskedText({ text }: MaskedTextProps) {
  return text.split(/(\[[A-Z_0-9]+\])/g).map((part, index) => (
    part.startsWith('[')
      ? <span className="tok" key={`${part}-${index}`}>{part}</span>
      : part
  ))
}
