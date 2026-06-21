const Badge = ({ className = '', children, dot }) => (
  <span className={`badge ${className}`}>
    {dot && <span className={`inline-block w-1.5 h-1.5 rounded-full ${dot}`} />}
    {children}
  </span>
);

export default Badge;
