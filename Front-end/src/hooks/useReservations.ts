import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationApi } from '@/api/reservation.api';
import { message } from 'antd';

export const useReservations = () => {
  const queryClient = useQueryClient();

  const { data: reservations, isLoading, refetch } = useQuery({
    queryKey: ['my-reservations'],
    queryFn: reservationApi.getMyReservations,
  });

  const createMutation = useMutation({
    mutationFn: reservationApi.createReservation,
    onSuccess: () => {
      message.success('Reservation created successfully!');
      queryClient.invalidateQueries({ queryKey: ['my-reservations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to create reservation');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) =>
      reservationApi.cancelReservation(id, reason),
    onSuccess: () => {
      message.success('Reservation cancelled successfully!');
      queryClient.invalidateQueries({ queryKey: ['my-reservations'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to cancel reservation');
    },
  });

  return {
    reservations,
    isLoading,
    refetch,
    createReservation: createMutation.mutate,
    cancelReservation: cancelMutation.mutate,
    isCreating: createMutation.isPending,
    isCancelling: cancelMutation.isPending,
  };
};

export const useAvailableSlots = (startTime?: string, endTime?: string) => {
  return useQuery({
    queryKey: ['available-slots', startTime, endTime],
    queryFn: () => reservationApi.getAvailableSlots(startTime!, endTime!),
    enabled: !!startTime && !!endTime,
  });
};

