// store/students.js
// simple reactive store for students (shared between components)
import { reactive, watch } from 'vue'

const STORAGE_KEY = 'grapejs_students_v1'

// load students dari localStorage dengan fallback []
function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed
    return []
  } catch (e) {
    console.error('Failed parsing students from localStorage:', e)
    return []
  }
}

const state = reactive({
  students: loadStudents(),
  // editing info used to transfer data from SiswaList -> Editor
  editingIndex: null,
  editingData: null,
})

// persist ke localStorage whenever students change
watch(
  () => state.students,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch (e) {
      console.error('Failed saving students:', e)
    }
  },
  { deep: true }
)

// === CRUD FUNCTIONS ===

// Tambah siswa baru
export function addStudent(data) {
  if (typeof data === 'string') {
    state.students.push({ nama: data, design: '' })
  } else if (data && typeof data === 'object') {
    state.students.push({
      nama: data.nama || '',
      design: data.design || '',
      ...data, // simpan field tambahan jika ada
    })
  }
}

// Update siswa by index
export function updateStudent(index, data) {
  if (index >= 0 && index < state.students.length) {
    Object.assign(state.students[index], data) // merge supaya design/nama tidak hilang
  }
}

// Hapus siswa
export function deleteStudent(index) {
  if (index >= 0 && index < state.students.length) {
    state.students.splice(index, 1)
  }
}

// Set mode editing
export function setEditing(index, data) {
  state.editingIndex = index
  state.editingData = { ...data }
}

// Clear editing
export function clearEditing() {
  state.editingIndex = null
  state.editingData = null
}

export default state
