import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const initialState = {
    token: ''
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        saveToken(state, action: PayloadAction<string>) {
            state.token = action.payload
        },

    },
})

export const { saveToken } = authSlice.actions
export default authSlice.reducer
