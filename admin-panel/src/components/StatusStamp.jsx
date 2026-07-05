const statusConfig = {
  pending: { label: 'Pending', color: '#5B5A52', bg: '#ECE9E1' },
  approved: { label: 'Approved', color: '#3A5DA8', bg: '#DDE5F3' },
  processing: { label: 'Processing', color: '#9C5A1E', bg: '#F2DFC8' },
  out_for_delivery: { label: 'Out for delivery', color: '#9C5A1E', bg: '#F2DFC8' },
  delivered: { label: 'Delivered', color: '#3D7A55', bg: '#DCEBE1' },
  rejected: { label: 'Rejected', color: '#B23A3A', bg: '#F3DCDC' },
  cancelled: { label: 'Cancelled by booker', color: '#8A8779', bg: '#ECE9E1' },
};
export default function StatusStamp({ status }) {
  const cfg = statusConfig[status] || statusConfig.pending;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px 4px 8px',
        fontSize: 11.5,
        fontWeight: 700,
        letterSpacing: '0.03em',
        textTransform: 'uppercase',
        color: cfg.color,
        background: cfg.bg,
        fontFamily: 'var(--font-mono)',
        clipPath:
          'polygon(6px 0, 100% 0, 100% 100%, 6px 100%, 0 50%)',
        whiteSpace: 'nowrap',
      }}
    >
      {cfg.label}
    </span>
  );
}
