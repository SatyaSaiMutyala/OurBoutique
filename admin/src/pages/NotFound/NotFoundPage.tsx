import { Button, Paper, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <Paper sx={{ p: 5, textAlign: 'center' }}>
      <Typography variant="h5">Page not found</Typography>
      <Typography color="text.secondary" sx={{ my: 1.5 }}>
        This page doesn’t exist or was moved.
      </Typography>
      <Button component={Link} to="/" variant="contained">
        Go to dashboard
      </Button>
    </Paper>
  );
}
