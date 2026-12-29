import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({plugins:[react()],server:{port:5173,proxy:{'/api/auth':'http://localhost:8081','/api/students':'http://localhost:8082','/api/companies':'http://localhost:8083','/api/drives':'http://localhost:8084','/api/eligibility':'http://localhost:8085','/api/applications':'http://localhost:8086','/api/notifications':'http://localhost:8087'}}})
