// // src/components/ui/AlertBadge.jsx
// import { ALERT_LEVELS } from "@/config/sidebarItems";

// export default function AlertBadge({ level }) {
//   const def = ALERT_LEVELS[level] || ALERT_LEVELS.NORMAL;
//   return (
//     <span
//       style={{
//         display: "inline-flex",
//         alignItems: "center",
//         gap: 4,
//         padding: "2px 8px",
//         borderRadius: 4,
//         fontSize: 11,
//         fontWeight: 600,
//         background: def.bg,
//         color: def.color,
//       }}
//     >
//       <span
//         style={{
//           width: 6,
//           height: 6,
//           borderRadius: "50%",
//           background: def.color,
//         }}
//       />
//       {def.label}
//     </span>
//   );
// }



// // src/components/ui/AlertBadge.jsx
// import { ALERT_STATUS } from "@/modules/basin-dashboard/riverGauge/riverGaugeData";

// export default function AlertBadge({ level }) {
//   const def = ALERT_STATUS[level] || ALERT_STATUS.NORMAL;
//   return (
//     <span
//       style={{
//         display: "inline-flex",
//         alignItems: "center",
//         gap: 4,
//         padding: "2px 8px",
//         borderRadius: 4,
//         fontSize: 11,
//         fontWeight: 600,
//         background: def.bg,
//         color: def.color,
//       }}
//     >
//       <span style={{ width: 6, height: 6, borderRadius: "50%", background: def.dot || def.color }} />
//       {def.label}
//     </span>
//   );
// }

// src/components/ui/AlertBadge.jsx
import { ALERT_STATUS } from "@/modules/basin-dashboard/riverGauge/riverGaugeData";

export default function AlertBadge({ level, statusMap }) {
  const map = statusMap || ALERT_STATUS;
  const def = map[level] || map.NORMAL || { bg: "#f8fafc", color: "#94a3b8", label: level };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 8px",
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 600,
        background: def.bg,
        color: def.color,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: def.dot || def.color }} />
      {def.label}
    </span>
  );
}
