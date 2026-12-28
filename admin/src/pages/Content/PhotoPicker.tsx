import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import { Box, Button, Stack } from '@mui/material';
import { useRef } from 'react';
import { useUploadPhotoMutation } from '../../api';
import { photoSrc } from '../../utils/photos';

/** Shows a photo and lets the admin pick a new one: it is uploaded, then `onChange` gets its URL. */
/** `purpose`: what the upload is for (the server sizes it); `onClear`: shows "Remove photo". */
export function PhotoPicker({
  src,
  onChange,
  label = 'Change photo',
  purpose = 'banner',
  onClear,
}: {
  src: string | null;
  onChange: (url: string) => void;
  label?: string;
  purpose?: 'banner' | 'service-photo';
  onClear?: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [upload, uploading] = useUploadPhotoMutation();
  const shown = photoSrc(src);
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      {shown ? (
        <Box component="img" src={shown} alt="" sx={{ width: 96, height: 72, objectFit: 'cover', borderRadius: 2, border: 1, borderColor: 'divider' }} />
      ) : (
        <Box sx={{ width: 96, height: 72, borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'action.hover' }} />
      )}
      <Button variant="outlined" startIcon={<PhotoCameraRoundedIcon />} loading={uploading.isLoading} onClick={() => input.current?.click()}>{label}</Button>
      {onClear ? <Button color="inherit" onClick={onClear}>Remove photo</Button> : null}
      <input
        ref={input}
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={label}
        onChange={e => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          const body = new FormData();
          body.append('purpose', purpose);
          body.append('file', file);
          void upload(body).unwrap().then(r => onChange(r.url), () => undefined);
        }}
      />
    </Stack>
  );
}
