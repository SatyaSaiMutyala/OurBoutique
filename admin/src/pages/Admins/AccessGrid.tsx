import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import {
  ACCESS_LEVEL_LABEL,
  ADMIN_MODULE_LABEL,
  ADMIN_MODULES,
  accessOf,
  VIEW_ONLY_MODULES,
  type AccessLevel,
  type AdminAccess,
  type AdminModule,
  type AdminRoleName,
} from '../../contract';
import { colors } from '../../theme';

const LEVELS: AccessLevel[] = ['none', 'view', 'edit'];

/** Why a level can't be picked here (none: it can). */
function lockedReason(module: AdminModule, level: AccessLevel): string | null {
  if (level !== 'edit') return null;
  if (module === 'admins') return 'Only super admins add or change admin users';
  if (VIEW_ONLY_MODULES.includes(module)) return 'There is nothing to change here';
  return null;
}

type Props = {
  role: AdminRoleName;
  value: AdminAccess;
  onChange: (next: AdminAccess) => void;
  /** Their own account: shown, not changed. */
  disabled?: boolean;
};

/**
 * Admin users → what this admin may do, per module: None (hidden), View (opens, changes nothing),
 * Edit. Starts from the role's template; the server stores only what differs from it.
 */
export function AccessGrid({ role, value, onChange, disabled }: Props) {
  if (role === 'superAdmin') {
    return (
      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: colors.tint, border: `1px solid ${colors.border}` }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>Full access</Typography>
        <Typography variant="body2" color="text.secondary">A super admin can see and change everything, including admin users.</Typography>
      </Box>
    );
  }
  const template = accessOf(role);
  const custom = ADMIN_MODULES.some(m => value[m] !== template[m]);
  return (
    <Box role="group" aria-label="Module access">
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>What they can open and change</Typography>
        {custom && !disabled && (
          <Button size="small" onClick={() => onChange(template)}>
            Reset to {role === 'manager' ? 'Manager' : 'Support'} defaults
          </Button>
        )}
      </Stack>
      {disabled && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          You can’t change your own access. Another super admin can.
        </Typography>
      )}
      <Box sx={{ border: `1px solid ${colors.border}`, borderRadius: 2, overflow: 'hidden' }}>
        {ADMIN_MODULES.map((m, i) => (
          <Stack
            key={m}
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 1.5, py: 0.75, bgcolor: i % 2 ? colors.surface : colors.white }}
          >
            <Typography variant="body2" sx={{ fontWeight: value[m] === 'none' ? 400 : 600, color: value[m] === 'none' ? colors.muted : colors.text }}>
              {ADMIN_MODULE_LABEL[m]}
            </Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={value[m]}
              disabled={disabled}
              aria-label={ADMIN_MODULE_LABEL[m]}
              onChange={(_, next: AccessLevel | null) => next && onChange({ ...value, [m]: next })}
            >
              {LEVELS.map(l => {
                const why = lockedReason(m, l);
                return (
                  <ToggleButton key={l} value={l} disabled={disabled || !!why} title={why ?? undefined} aria-label={`${ADMIN_MODULE_LABEL[m]}: ${ACCESS_LEVEL_LABEL[l]}`} sx={{ px: 1.25, py: 0.25, fontSize: 12, textTransform: 'none' }}>
                    {ACCESS_LEVEL_LABEL[l]}
                  </ToggleButton>
                );
              })}
            </ToggleButtonGroup>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}
