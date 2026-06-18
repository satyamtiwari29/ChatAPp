import { configureStore, combineReducers } from '@reduxjs/toolkit'

import authSlice from '@/redux/slice/authSlice'

import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist'
import storage from 'redux-persist/lib/storage'

/* ================= PERSIST CONFIG ================= */

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], 
}

/* ================= ROOT REDUCER ================= */

const rootReducer = combineReducers({
  auth: authSlice
})

/* ================= PERSISTED REDUCER ================= */

const persistedReducer = persistReducer(persistConfig, rootReducer)

/* ================= STORE ================= */

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
        ],
      },
    }),
})

/* ================= PERSISTOR ================= */

export const persistor = persistStore(store)

/* ================= TYPES ================= */

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
