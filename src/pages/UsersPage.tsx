import React from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  Snackbar,
  Stack,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Tooltip,
} from '@mui/material'
import Slide from '@mui/material/Slide'
import type { SlideProps } from '@mui/material/Slide'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'
import UserForm from '../components/UserForm'
import UserTable from '../components/UserTable'
import { useUsers } from '../hooks/useUsers'

const TransitionLeft = React.forwardRef(function TransitionLeft(
  props: Omit<SlideProps, 'direction'>,
  ref: React.Ref<unknown>
) {
  return <Slide {...props} direction="left" ref={ref} />
})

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
  const [searchInput, setSearchInput] = React.useState('')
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

  // Debounce the search input to improve UX on large lists
  React.useEffect(() => {
    const h = setTimeout(() => {
      setSearchQuery(searchInput)
      setPage(0)
    }, 250)
    return () => clearTimeout(h)
  }, [searchInput])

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
              size="small"
              label="Search by name"
              placeholder="Type a name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: searchInput ? (
                  <InputAdornment position="end">
                    <Tooltip title="Clear">
                      <IconButton
                        aria-label="Clear search"
                        size="small"
                        edge="end"
                        onClick={() => setSearchInput('')}
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ) : undefined,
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

        {/* Settings section removed */}
      </Stack>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        TransitionComponent={TransitionLeft}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  )
}

