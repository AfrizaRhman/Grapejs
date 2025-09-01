<template>
  <div class="editor-page">
    <h2>Editor GrapeJS + CRUD Nama Siswa</h2>
    <div class="toolbar">
      <button @click="insertNamaBlock">Tambah Block: Input Nama</button>
      <button @click="saveFromEditor">Simpan dari Editor → Daftar</button>
      <button @click="clearCanvas">Clear Canvas</button>
      <button v-if="isEditing" @click="saveEditFromEditor">Simpan Perubahan Edit</button>
    </div>

    <div class="editor-container">
      <!-- GrapeJS Editor -->
      <div id="gjs" class="editor"></div>

      <!-- Komponen CRUD -->
      <SiswaList />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import grapesjs from 'grapesjs'
import 'grapesjs/dist/css/grapes.min.css'
import SiswaList from '../components/SiswaList.vue'
import state, { addStudent, updateStudent, clearEditing } from '../store/students'
import { useRouter } from 'vue-router'

const router = useRouter()
const editor = ref(null)
const isEditing = ref(false)
const editingIndex = ref(null)

onMounted(() => {
  editor.value = grapesjs.init({
    container: '#gjs',
    height: '80vh',
    storageManager: false,
    fromElement: false,
    components: '',
    style: `
      .form-group { margin-bottom: 8px; }
      label { display: block; font-weight: 600; margin-bottom: 4px; }
      input[type="text"] { padding: 6px; width: 100%; box-sizing: border-box; }
      .row { display: flex; gap: 10px; }
      .col { flex: 1; border: 1px dashed #ccc; padding: 10px; min-height: 50px; }
    `,
    styleManager: {
      sectors: [
        { name: 'General', open: true, buildProps: ['float', 'display', 'position'] },
        { name: 'Dimension', open: false, buildProps: ['width', 'height', 'margin', 'padding'] },
        { name: 'Typography', open: false, buildProps: ['font-size', 'font-weight', 'color', 'line-height'] },
        { name: 'Decorations', open: false, buildProps: ['background-color', 'border', 'border-radius', 'box-shadow'] }
      ]
    },
    assetManager: {
      upload: false, // kita gunakan input file HTML
      openAssetsOnDrop: true,
      embedAsBase64: true,
      assets: []
    }
  })

  // === BLOK-BLOK TAMBAHAN ===

  // Input Nama
  editor.value.BlockManager.add('input-nama', {
    label: 'Input Nama',
    category: 'Form',
    attributes: { class: 'fa fa-user' },
    content: `
      <div class="form-group">
        <label>Nama Siswa:</label>
        <input type="text" name="nama" placeholder="Masukkan Nama" />
      </div>
    `
  })

  // Column Layouts
  editor.value.BlockManager.add('col-1', {
    label: '1 Kolom',
    category: 'Layout',
    content: `
      <div class="row">
        <div class="col">1 Kolom</div>
      </div>
    `
  })

  editor.value.BlockManager.add('col-2', {
    label: '2 Kolom',
    category: 'Layout',
    content: `
      <div class="row">
        <div class="col">Kolom 1</div>
        <div class="col">Kolom 2</div>
      </div>
    `
  })

  editor.value.BlockManager.add('col-3', {
    label: '3 Kolom',
    category: 'Layout',
    content: `
      <div class="row">
        <div class="col">Kolom 1</div>
        <div class="col">Kolom 2</div>
        <div class="col">Kolom 3</div>
      </div>
    `
  })

  editor.value.BlockManager.add('col-4', {
    label: '4 Kolom',
    category: 'Layout',
    content: `
      <div class="row">
        <div class="col">Kolom 1</div>
        <div class="col">Kolom 2</div>
        <div class="col">Kolom 3</div>
        <div class="col">Kolom 4</div>
      </div>
    `
  })

  // === BLOK GAMBAR ===
  editor.value.BlockManager.add('image-block', {
    label: 'Gambar',
    category: 'Basic',
    attributes: { class: 'fa fa-image' },
    content: { type: 'image' } // otomatis pakai asset manager
  })

  // Text
  editor.value.BlockManager.add('text-block', {
    label: 'Teks',
    category: 'Basic',
    attributes: { class: 'fa fa-font' },
    content: `<p>Tulis teks di sini...</p>`
  })

  // Link
  editor.value.BlockManager.add('link-block', {
    label: 'Link',
    category: 'Basic',
    attributes: { class: 'fa fa-link' },
    content: `<a href="https://example.com" target="_blank">Kunjungi Website</a>`
  })

  // === EDIT MODE ===
  if (state.editingData && state.editingIndex !== null) {
    isEditing.value = true
    editingIndex.value = state.editingIndex
    const name = state.editingData.nama || ''
    const markup = `
      <form id="studentForm">
        <div class="form-group">
          <label>Nama Siswa:</label>
          <input type="text" name="nama" placeholder="Masukkan Nama" value="${escapeHtml(name)}" />
        </div>
      </form>
    `
    editor.value.setComponents(markup)
    clearEditing()
  }
})

// === HELPER ===
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// === ACTION ===
function insertNamaBlock() {
  const bm = editor.value.BlockManager
  const block = bm.get('input-nama')
  if (block) {
    editor.value.Components.add(block.get('content'))
  }
}

function clearCanvas() {
  editor.value.setComponents('')
  isEditing.value = false
  editingIndex.value = null
}

function saveFromEditor() {
  const wrapper = document.querySelector('#gjs')
  if (!wrapper) {
    alert('Editor tidak tersedia.')
    return
  }

  const inputs = wrapper.querySelectorAll('input[type="text"], input:not([type])')
  if (!inputs || inputs.length === 0) {
    alert('Tidak menemukan input pada canvas. Tambahkan input Nama terlebih dahulu.')
    return
  }

  let added = 0
  inputs.forEach((inp) => {
    const val = inp.value?.trim() || inp.getAttribute('value')?.trim() || ''
    if (val) {
      // simpan nama + desain editor
      addStudent({
        nama: val,
        design: editor.value.getHtml() // simpan design sebagai HTML
      })
      added++
    }
  })

  if (added > 0) {
    alert(`${added} siswa ditambahkan ke daftar.`)
  } else {
    alert('Tidak ada nilai pada input.')
  }
}

function saveEditFromEditor() {
  const wrapper = document.querySelector('#gjs')
  if (!wrapper) {
    alert('Editor tidak tersedia.')
    return
  }
  const input = wrapper.querySelector('input[type="text"], input:not([type])')
  if (!input) {
    alert('Tidak menemukan input di canvas untuk disimpan.')
    return
  }
  const val = input.value?.trim() || input.getAttribute('value')?.trim() || ''
  if (!val) {
    alert('Isi nama siswa terlebih dahulu.')
    return
  }
  if (editingIndex.value !== null) {
    updateStudent(editingIndex.value, {
      nama: val,
      design: editor.value.getHtml()
    })
    alert('Perubahan disimpan.')
    isEditing.value = false
    editingIndex.value = null
    router.push({ name: 'Home' })
  } else {
    alert('Tidak ada index edit yang valid.')
  }
}
</script>

<style>
.editor-page {
  padding: 20px;
}
.toolbar {
  margin-bottom: 10px;
  display: flex;
  gap: 8px;
}
.editor-container {
  display: flex;
  gap: 20px;
}
.editor {
  flex: 2;
  min-height: 80vh;
  border: 1px solid #ddd;
  padding: 8px;
  box-sizing: border-box;
}
</style>
