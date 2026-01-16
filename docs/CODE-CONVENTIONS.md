# Typescrirpt

## Prefer Null over Undefined

- Null is explicit absence, while undefined is implicit
  (for example, optional fields and parameters).
- Null always explicitly defines intentional absence,
  while undefined sometimes happens unintentionally.
  Primarily using null surfaces unintentional uses of undefined.
- Null is more verbose, which helps to question the necessity of absence.
- The project boundary should not leak undefined.
  For example, mappers should convert undefined to null.