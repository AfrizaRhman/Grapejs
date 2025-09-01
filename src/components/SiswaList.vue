<template>
  <div class="crud-section">
    <h3>Daftar Siswa</h3>

    <!-- Tambah Data cepat (manual) -->
    <form @submit.prevent="addSiswaManual" class="add-form">
      <input v-model="newSiswa" placeholder="Masukkan Nama Siswa" />
      <button type="submit">Tambah</button>
    </form>

    <!-- Tabel Data dengan Checkbox -->
    <ul class="student-list">
      <li v-for="(s, index) in students" :key="index" class="student-item">
        <input
          type="checkbox"
          v-model="selected"
          :value="index"
          title="Pilih"
        />

        <span v-if="editIndex !== index">{{ s.nama }}</span>
        <input
          v-else
          v-model="editNama"
          placeholder="Edit nama"
        />

        <div class="actions">
          <button v-if="editIndex !== index" @click="startEdit(index, s.nama)">Edit</button>
          <button v-if="editIndex === index" @click="saveEdit(index)">Simpan</button>

          <!-- Edit in Editor -->
          <button @click="editInEditor(index)">Edit in Editor</button>

          <button @click="deleteOne(index)">Hapus</button>
        </div>
      </li>
    </ul>

    <!-- Nama yang dipilih -->
    <div class="selected-box" v-if="selected.length">
      <h4>Nama Terpilih:</h4>
      <ul>
        <li v-for="idx in selected" :key="idx">{{ students[idx].nama }}</li>
      </ul>
      <button @click="clearSelected">Bersihkan Pilihan</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import state, { addStudent, deleteStudent, updateStudent, setEditing } from '../store/students'

const router = useRouter()
const students = state.students
const newSiswa = ref('')
const editIndex = ref(null)
const editNama = ref('')
const selected = ref([])

// Tambah siswa + langsung edit di editor
function addSiswaManual() {
  if (!newSiswa.value.trim()) return

  // 1. Tambah ke store
  addStudent({ nama: newSiswa.value.trim() })

  // 2. Ambil index siswa terakhir
  const newIndex = students.length - 1

  // 3. Set siswa baru itu untuk diedit
  setEditing(newIndex, { ...students[newIndex] })

  // 4. Arahkan ke editor
  router.push({ name: 'Editor' })

  // Reset input
  newSiswa.value = ''
}

// Hapus
function deleteOne(index) {
  deleteStudent(index)
  const pos = selected.value.indexOf(index)
  if (pos !== -1) selected.value.splice(pos, 1)
  selected.value = selected.value.map((i) => (i > index ? i - 1 : i)).filter((v) => v !== index)
}

// Edit inline
function startEdit(index, nama) {
  editIndex.value = index
  editNama.value = nama
}
function saveEdit(index) {
  if (!editNama.value.trim()) return
  updateStudent(index, { nama: editNama.value.trim() })
  editIndex.value = null
  editNama.value = ''
}

// Edit in Editor manual
function editInEditor(index) {
  setEditing(index, { ...students[index] })
  router.push({ name: 'Editor' })
}

function clearSelected() {
  selected.value = []
}
</script>
