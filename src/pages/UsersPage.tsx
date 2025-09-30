import React from 'react'
import { Alert, Box, Button, Container, Snackbar, Stack, TextField, Typography } from '@mui/material'
import UserForm from '../components/UserForm'
import UserTable from '../components/UserTable'
import { useUsers } from '../hooks/useUsers'

export default function UsersPage() {
  const {
    users,
    isPending,
    isError,
    error,
    refetch,
    createUser,
    isCreating,
    deleteUser,
  } = useUsers()

  const [searchQuery, setSearchQuery] = React.useState('')
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [deletingId, setDeletingId] = React.useState<number | null>(null)

  const [toast, setToast] = React.useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info'
  }>({ open: false, message: '', severity: 'info' })

  const handleCloseToast = () => setToast((t) => ({ ...t, open: false }))

  const handleAdd = async ({ name, email }: { name: string; email: string }) => {
    try {
      await createUser({ name, email, company: { name: 'Unknown' } })
      setToast({ open: true, message: 'User added successfully', severity: 'success' })
      // reset to first page to see the new user if needed
      setPage(0)
    } catch (e) {
      setToast({ open: true, message: 'Failed to add user', severity: 'error' })
      throw e
    }
  }

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    try {
      await deleteUser(id)
      setToast({ open: true, message: 'User deleted', severity: 'success' })
    } catch {
      setToast({ open: true, message: 'Failed to delete user', severity: 'error' })
    } finally {
      setDeletingId((curr) => (curr === id ? null : curr))
    }
  }

  const handlePageChange = (_: unknown, newPage: number) => setPage(newPage)
  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const errorMessage = error instanceof Error ? error.message : 'Failed to load users.'

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography id="users" variant="h4" component="h1" gutterBottom>
          Users
        </Typography>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">
          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              label="Search by name"
              placeholder="Type a name..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(0)
              }}
              inputProps={{
                'aria-label': 'Search users by name',
              }}
            />
          </Box>
          <Box id="add-user" sx={{ flex: 1, display: 'flex', alignItems: 'stretch' }}>
            <UserForm onAdd={handleAdd} isSubmitting={isCreating} />
          </Box>
        </Stack>

        {isError && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => refetch()} aria-label="Retry">
                Retry
              </Button>
            }
            role="alert"
            aria-live="assertive"
          >
            {errorMessage}
          </Alert>
        )}

        <Box>
          <UserTable
            users={users ?? []}
            onDelete={handleDelete}
            searchQuery={searchQuery}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
            deletingId={deletingId}
            isLoading={isPending}
          />
        </Box>

        <Box id="settings" sx={{ pt: 6 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Settings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Coming soon.
          </Typography>
        </Box>
      </Stack>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  )
}

