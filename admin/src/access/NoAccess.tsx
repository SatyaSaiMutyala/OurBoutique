import { Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { SectionCard } from '../components/common/SectionCard';

/** A page this admin may not open (its module is None for them). */
export function NoAccess() {
  return (
    <SectionCard title="You don’t have access to this page">
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Ask a super admin to give you access in Admin users.
      </Typography>
      <Button component={Link} to="/" variant="outlined">
        Go to the dashboard
      </Button>
    </SectionCard>
  );
}
