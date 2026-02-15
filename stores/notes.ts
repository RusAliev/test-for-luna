import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TodoItem, Note } from '~/types/notes'
import { generateId } from '~/utils/id'

const STORAGE_KEY = 'notes-app-data'

function isClient(): boolean {
  return typeof window !== 'undefined'
}

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])

  const loadFromStorage = () => {
    if (!isClient()) return
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        notes.value = JSON.parse(stored)
      }
    } catch (e) {
      console.error('Failed to load notes from storage:', e)
    }
  }

  const saveToStorage = () => {
    if (!isClient()) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.value))
    } catch (e) {
      console.error('Failed to save notes to storage:', e)
    }
  }

  loadFromStorage()

  const getNoteById = (id: string) => {
    return notes.value.find(note => note.id === id)
  }

  const createNote = (title: string, todos: TodoItem[] = []) => {
    const newNote: Note = {
      id: generateId(),
      title,
      todos,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    notes.value = [...notes.value, newNote]
    saveToStorage()
    return newNote
  }

  const updateNote = (id: string, title: string, todos: TodoItem[]) => {
    const index = notes.value.findIndex(note => note.id === id)
    if (index === -1) return null

    const note = notes.value[index]
    if (!note) return null

    const updatedNote: Note = {
      id: note.id,
      title,
      todos,
      createdAt: note.createdAt,
      updatedAt: Date.now()
    }
    notes.value = [
      ...notes.value.slice(0, index),
      updatedNote,
      ...notes.value.slice(index + 1)
    ]
    saveToStorage()
    return updatedNote
  }

  const deleteNote = (id: string) => {
    const index = notes.value.findIndex(note => note.id === id)
    if (index === -1) return false

    notes.value = notes.value.filter(note => note.id !== id)
    saveToStorage()
    return true
  }

  return {
    notes: computed(() => notes.value),
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
    loadFromStorage,
    saveToStorage
  }
})
