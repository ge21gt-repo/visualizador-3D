export function SLDImage() {
  return (
    <div className="flex w-16 h-16">
      <svg viewBox="0 0 200 200">
        <defs></defs>
        <path fill="#333333" d="M0 0 L200 0 L200 200 L0 200Z"></path>
        <text
          x="100"
          y="100"
          textAnchor="middle"
          alignmentBaseline="middle"
          fill="#33ffaa"
          style={{
            fontSize: "70px",
            fontWeight: "bold"
          }}
        >
          SLD
        </text>
      </svg>
    </div>
  );
}
