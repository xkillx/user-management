import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getUsers, createUser as createUserApi, deleteUser as deleteUserApi } from '../services/api'
import type { User } from '../types'

export type CreateUserPayload = Omit<User, 'id'>

export function useUsers() {
  const queryClient = useQueryClient()

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
  })

  const createUser = useMutation({
    mutationFn: (payload: CreateUserPayload) => createUserApi(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const deleteUser = useMutation({
    mutationFn: (id: number) => deleteUserApi(id),
    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: ['users'] })
      const previousUsers = queryClient.getQueryData<User[]>(['users'])
      if (previousUsers) {
        queryClient.setQueryData<User[]>(
          ['users'],
          previousUsers.filter((u) => u.id !== id)
        )
      }
      return { previousUsers }
    },
    onError: (_error, _id, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData<User[]>(['users'], context.previousUsers)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  return {
    usersQuery,
    users: usersQuery.data,
    isPending: usersQuery.isPending,
    isError: usersQuery.isError,
    error: usersQuery.error,
    refetch: usersQuery.refetch,

    createUser: createUser.mutateAsync,
    isCreating: createUser.isPending,

    deleteUser: deleteUser.mutateAsync,
    isDeleting: deleteUser.isPending,
  }
}
