import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import { Box, Button, Stack } from '@mui/material';
import { useRef } from 'react';

/** Shows a photo and lets the admin pick a new one (static phase: a local preview; later it uploads). */
export function PhotoPicker({ src, onChange, label = 'Change photo' }: { src: string; onChange: (url: string) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <Box component="img" src={src} alt="" sx={{ width: 96, height: 72, objectFit: 'cover', borderRadius: 2, border: 1, borderColor: 'divider' }} />
      <Button variant="outlined" startIcon={<PhotoCameraRoundedIcon />} onClick={() => input.current?.click()}>{label}</Button>
      <input
        ref={input}
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={label}
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) onChange(URL.createObjectURL(file));
          e.target.value = '';
        }}
      />
    </Stack>
  );
}
