<template>
    <div class="home">
      <h1>Selamat Datang di GrapeJS + Vue (CRUD Siswa)</h1>
      <p>Buka <router-link to="/editor">Editor</router-link> untuk mendesain form dan menyimpan data siswa ke daftar.</p>
  
      <h3>Daftar Siswa</h3>
      <ul>
        <li v-for="(s, idx) in students" :key="idx">
          {{ s.nama }}
          <button @click="editInEditor(idx)">Edit in Editor</button>
          <button @click="remove(idx)">Hapus</button>
        </li>
      </ul>
    </div>
  </template>
  
  <script setup>
  import state, { deleteStudent, setEditing } from '../store/students'
  import { useRouter } from 'vue-router'
  const students = state.students
  const router = useRouter()
  
  function remove(idx) {
    deleteStudent(idx)
  }
  
  function editInEditor(idx) {
    setEditing(idx, { ...students[idx] })
    router.push({ name: 'Editor' })
  }
  </script>
  
  <style>
  .home { padding: 20px; }
  .home ul { list-style: none; padding: 0; }
  .home li { margin-bottom: 6px; }
  </style>
  