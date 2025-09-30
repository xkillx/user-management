import axios from 'axios';
import type { User } from '../types';

export const api = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com/users',
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function getUsers(): Promise<User[]> {
  const { data } = await api.get<User[]>('/');
  return data;
}

export async function createUser(payload: Omit<User, 'id'>): Promise<User> {
  const { data } = await api.post<User>('/', payload);
  return data;
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/${id}`);
}
