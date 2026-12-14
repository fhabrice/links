'use client';

export default function ShinyText({
  children,
  className = '',
  as: Tag = 'span',
  ...rest
}) {
  return (
    <Tag className={`rb-shiny-text${className ? ` ${className}` : ''}`} {...rest}>
      {children}
    </Tag>
  );
}
