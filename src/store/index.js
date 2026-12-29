import { configureStore, createSlice } from '@reduxjs/toolkit'
// Temporary auth slice: M3 replaces it with authSlice.js and complaintSlice.js
const auth = createSlice({
  name: 'auth',
  initialState: { user: JSON.parse(localStorage.getItem('user') || 'null') },
  reducers: {
    loggedIn(s, { payload }) { s.user = payload.user; localStorage.setItem('token', payload.token); localStorage.setItem('user', JSON.stringify(payload.user)) },
    loggedOut(s) { s.user = null; localStorage.removeItem('token'); localStorage.removeItem('user') },
  },
})
export const { loggedIn, loggedOut } = auth.actions
export default configureStore({ reducer: { auth: auth.reducer } })
