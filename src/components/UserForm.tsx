import React from 'react'
import { Box, Button, TextField, CircularProgress, Stack, InputAdornment } from '@mui/material'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import RestartAltIcon from '@mui/icons-material/RestartAlt'

export interface UserFormProps {
  onAdd: (payload: { name: string; email: string }) => Promise<void> | void
  isSubmitting?: boolean
}

export default function UserForm({ onAdd, isSubmitting = false }: UserFormProps) {
  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [errors, setErrors] = React.useState<{ name?: string; email?: string }>({})
  const [localSubmitting, setLocalSubmitting] = React.useState(false)
  const nameRef = React.useRef<HTMLInputElement>(null)
  const isDirty = name.trim().length > 0 || email.trim().length > 0

  const validate = () => {
    const next: typeof errors = {}
    if (!name.trim()) next.name = 'Name is required'
    if (!email.trim()) next.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Enter a valid email address'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate()) return
    try {
      setLocalSubmitting(true)
      await onAdd({ name: name.trim(), email: email.trim() })
      setName('')
      setEmail('')
      setErrors({})
      nameRef.current?.focus()
    } finally {
      setLocalSubmitting(false)
    }
  }
  const disabled = isSubmitting || localSubmitting

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Add user form">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr auto' },
          gap: 1.5,
          alignItems: 'stretch',
        }}
      >
        <TextField
          inputRef={nameRef}
          size="small"
          label="Name"
          placeholder="e.g., Jane Doe"
          id="name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
          required
          autoComplete="name"
          autoFocus
          error={Boolean(errors.name)}
          helperText={errors.name}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PersonOutlineIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          inputProps={{ 'aria-required': true, 'aria-invalid': Boolean(errors.name) }}
        />

        <TextField
          size="small"
          label="Email"
          placeholder="e.g., jane@example.com"
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          required
          autoComplete="email"
          error={Boolean(errors.email)}
          helperText={errors.email}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <EmailOutlinedIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          inputProps={{ 'aria-required': true, 'aria-invalid': Boolean(errors.email) }}
        />

        <Stack direction="row" spacing={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }} sx={{ height: '100%' }}>
          <Button
            type="button"
            variant="text"
            color="inherit"
            startIcon={<RestartAltIcon />}
            onClick={() => {
              setName('')
              setEmail('')
              setErrors({})
              nameRef.current?.focus()
            }}
            disabled={!isDirty || disabled}
            aria-label="Reset form"
          >
            Reset
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={disabled}
            aria-label="Add user"
          >
            {disabled ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} aria-label="Submitting" />
                Adding...
              </>
            ) : (
              'Add User'
            )}
          </Button>
        </Stack>
      </Box>
    </Box>
  )
}
