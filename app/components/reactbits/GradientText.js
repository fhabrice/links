'use client';

export default function GradientText({
  children,
  className = '',
  as: Tag = 'span',
  ...rest
}) {
  return (
    <Tag className={`rb-gradient-text${className ? ` ${className}` : ''}`} {...rest}>
      {children}
    </Tag>
  );
}
