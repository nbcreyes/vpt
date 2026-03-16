import { Badge } from "../ui/index.js";
import { getStatusConfig } from "../../utils/poStatus.js";

export function POStatusBadge({ status }) {
  const config = getStatusConfig(status);
  return <Badge color={config.color}>{config.label}</Badge>;
}