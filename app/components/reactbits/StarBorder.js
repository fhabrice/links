'use client';

export default function StarBorder({
  as: Tag = 'a',
  className = '',
  children,
  ...rest
}) {
  return (
    <Tag className={`rb-star-border${className ? ` ${className}` : ''}`} {...rest}>
      <span className="rb-star-border__anneau" aria-hidden="true" />
      <span className="rb-star-border__contenu">{children}</span>
    </Tag>
  );
}
