import {
    Dialog, DialogTitle, DialogContent, DialogContentText,
    DialogActions, Button, TextField, Box, Typography, Alert, CircularProgress
} from '@mui/material';
import { createReservation } from '../services/api';

export default function ReservationForm({ court, onCancel, onSuccess }) {
    const [formData, setFormData] = useState({
        fecha: '',
        hora_inicio: '',
        cliente_id: 1 // Ideally handled by backend from token
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await createReservation({
                cancha_id: court.id,
                ...formData,
                hora_inicio: parseInt(formData.hora_inicio)
            });
            onSuccess();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <Dialog open={true} onClose={onCancel} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ backgroundColor: 'background.paper', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                Reservar {court.nombre}
                <Typography variant="subtitle2" color="text.secondary">
                    {court.tipo_grama} - {court.tamano}
                </Typography>
            </DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent sx={{ backgroundColor: 'background.paper', pt: 3 }}>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
                    )}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Fecha"
                            type="date"
                            name="fecha"
                            required
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ min: new Date().toISOString().split('T')[0] }}
                            onChange={handleChange}
                        />

                        <TextField
                            label="Hora Inicio (0-23)"
                            type="number"
                            name="hora_inicio"
                            required
                            fullWidth
                            inputProps={{ min: 6, max: 23 }}
                            placeholder="Ej: 14"
                            onChange={handleChange}
                        />

                        <Box sx={{
                            p: 2,
                            bgcolor: 'rgba(204, 255, 0, 0.1)',
                            borderRadius: 1,
                            textAlign: 'center',
                            border: '1px solid rgba(204, 255, 0, 0.3)'
                        }}>
                            <Typography variant="h6" color="primary.main">
                                Total: ${court.precio_hora.toLocaleString()}
                            </Typography>
                        </Box>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ backgroundColor: 'background.paper', p: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <Button onClick={onCancel} color="inherit">
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{ minWidth: 120 }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Confirmar'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
