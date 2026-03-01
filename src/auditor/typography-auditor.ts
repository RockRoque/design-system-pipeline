import type { TypographyInstance } from '../types/tokens';
import type { TypographyCluster, TypographyInconsistency } from '../types/audit';

/**
 * Group typography instances by fontSize + fontWeight + fontFamily.
 */
export function clusterTypography(instances: TypographyInstance[]): TypographyCluster[] {
  const map = new Map<string, TypographyCluster>();

  for (const inst of instances) {
    const key = `${inst.fontSize}|${inst.fontWeight}|${inst.fontFamily}`;
    if (!map.has(key)) {
      map.set(key, {
        fontSize: inst.fontSize,
        fontWeight: inst.fontWeight,
        fontFamily: inst.fontFamily,
        lineHeight: inst.lineHeight,
        letterSpacing: inst.letterSpacing,
        instances: 0,
        elements: [],
      });
    }
    const cluster = map.get(key)!;
    cluster.instances += inst.count;
    if (inst.sampleText) cluster.elements.push(inst.sampleText);
  }

  return [...map.values()].sort((a, b) => b.instances - a.instances);
}

/**
 * Find typography inconsistencies — cases where similar elements
 * use different font sizes within the same weight class.
 */
export function findInconsistencies(instances: TypographyInstance[]): TypographyInconsistency[] {
  const inconsistencies: TypographyInconsistency[] = [];

  const byRole = new Map<string, TypographyInstance[]>();
  for (const inst of instances) {
    const key = `${inst.fontWeight}|${inst.fontFamily}`;
    if (!byRole.has(key)) byRole.set(key, []);
    byRole.get(key)!.push(inst);
  }

  for (const [role, group] of byRole) {
    const sizeMap = new Map<string, number>();
    for (const inst of group) {
      sizeMap.set(inst.fontSize, (sizeMap.get(inst.fontSize) || 0) + inst.count);
    }

    if (sizeMap.size > 1) {
      const values = [...sizeMap.entries()]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count);

      const canonical = values[0];

      inconsistencies.push({
        property: 'fontSize',
        element: role,
        values,
        recommendation: `Normalize to ${canonical.value} (used ${canonical.count} times vs ${values.slice(1).map((v) => `${v.value} used ${v.count} times`).join(', ')})`,
      });
    }
  }

  return inconsistencies;
}
