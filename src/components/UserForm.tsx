import React from 'react'
import { Box, Button, TextField, CircularProgress, Stack } from '@mui/material'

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
      <Stack spacing={2} alignItems="stretch">
        <TextField
          inputRef={nameRef}
          label="Name"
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
          inputProps={{ 'aria-required': true, 'aria-invalid': Boolean(errors.name) }}
        />
        <TextField
          label="Email"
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
          inputProps={{ 'aria-required': true, 'aria-invalid': Boolean(errors.email) }}
        />
        <Stack direction="row" justifyContent="flex-end">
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
      </Stack>
    </Box>
  )
}
