import React, { useEffect, useState } from 'react';
import {
    Container, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, Box, CircularProgress, Alert
} from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
    const [reservas, setReservas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        fetchReservas();
    }, []);

    const fetchReservas = async () => {
        try {
            const response = await fetch('http://localhost:3000/admin/reservas', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 403) throw new Error('Acceso denegado: Requiere rol de administrador');
                throw new Error('Error al cargar reservas');
            }

            const data = await response.json();
            setReservas(data.reservas || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;

    if (error) return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Alert severity="error">{error}</Alert>
        </Container>
    );

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', mb: 3 }}>
                Panel de Administración
            </Typography>

            <Paper sx={{ width: '100%', mb: 2, overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 600 }}>
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>Fecha</TableCell>
                                <TableCell>Hora</TableCell>
                                <TableCell>Cancha</TableCell>
                                <TableCell>Cliente</TableCell>
                                <TableCell>Email</TableCell>
                                <TableCell align="right">Precio</TableCell>
                                <TableCell align="center">Estado</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {reservas.map((row) => (
                                <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
                                    <TableCell>{row.id}</TableCell>
                                    <TableCell>{new Date(row.fecha).toLocaleDateString()}</TableCell>
                                    <TableCell>{row.hora_inicio}:00</TableCell>
                                    <TableCell>{row.cancha_nombre}</TableCell>
                                    <TableCell>{row.cliente_nombre}</TableCell>
                                    <TableCell>{row.cliente_email}</TableCell>
                                    <TableCell align="right">${row.precio_final.toLocaleString()}</TableCell>
                                    <TableCell align="center">
                                        <Chip label="Confirmada" color="success" size="small" />
                                    </TableCell>
                                </TableRow>
                            ))}
                            {reservas.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        No hay reservas registradas.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Container>
    );
}
