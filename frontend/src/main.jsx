import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// React 18 setup with createRoot
const rootElement = document.getElementById('root')
const root = ReactDOM.createRoot(rootElement)

// Add app-body class to root element for styling
rootElement.classList.add('app-body', 'root')

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

