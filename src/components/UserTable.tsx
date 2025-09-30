import React from 'react'
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TablePagination,
  Skeleton,
  Box,
  Tooltip,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import type { User } from '../types'

export interface UserTableProps {
  users: User[]
  onDelete: (id: number) => void | Promise<void>
  searchQuery: string
  page: number
  rowsPerPage: number
  onPageChange: (event: unknown, newPage: number) => void
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  deletingId?: number | null
  isLoading?: boolean
}

export default function UserTable({
  users,
  onDelete,
  searchQuery,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  deletingId,
  isLoading = false,
}: UserTableProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filtered = React.useMemo(() => {
    if (!normalizedQuery) return users
    return users.filter((u) => u.name.toLowerCase().includes(normalizedQuery))
  }, [users, normalizedQuery])

  const start = page * rowsPerPage
  const end = start + rowsPerPage
  const paginated = filtered.slice(start, end)

  const showEmpty = !isLoading && filtered.length === 0

  return (
    <Paper elevation={1}>
      <TableContainer aria-label="Users table">
        <Table size="medium" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell component="th" scope="col">ID</TableCell>
              <TableCell component="th" scope="col">Name</TableCell>
              <TableCell component="th" scope="col">Email</TableCell>
              <TableCell component="th" scope="col">Company</TableCell>
              <TableCell component="th" scope="col" align="right" aria-label="Actions column">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading && (
              Array.from({ length: Math.min(rowsPerPage, 5) }).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                  <TableCell><Skeleton width={40} /></TableCell>
                  <TableCell><Skeleton width="60%" /></TableCell>
                  <TableCell><Skeleton width="80%" /></TableCell>
                  <TableCell><Skeleton width="50%" /></TableCell>
                  <TableCell align="right">
                    <Skeleton variant="circular" width={32} height={32} />
                  </TableCell>
                </TableRow>
              ))
            )}

            {!isLoading && paginated.map((u) => (
              <TableRow key={u.id} hover tabIndex={0}>
                <TableCell>{u.id}</TableCell>
                <TableCell>{u.name}</TableCell>
                <TableCell>
                  <Box component="a" href={`mailto:${u.email}`} sx={{ color: 'primary.main', textDecoration: 'none' }} aria-label={`Email ${u.name}`}>
                    {u.email}
                  </Box>
                </TableCell>
                <TableCell>{u.company?.name ?? '-'}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Delete user">
                    <span>
                      <IconButton
                        aria-label={`Delete ${u.name}`}
                        color="error"
                        onClick={() => onDelete(u.id)}
                        disabled={deletingId === u.id}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}

            {showEmpty && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Box sx={{ py: 3, color: 'text.secondary' }}>No users found</Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        onPageChange={onPageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 25]}
        showFirstButton
        showLastButton
        labelRowsPerPage="Rows per page"
        aria-label="Users table pagination"
      />
    </Paper>
  )
}
