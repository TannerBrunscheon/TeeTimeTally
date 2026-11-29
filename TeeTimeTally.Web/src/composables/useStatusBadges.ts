/**
 * Composable for standardizing the display of round status badges and text.
 */
export function useStatusBadges() {
  const getStatusBadgeClass = (status: string): string => {
    switch (status) {
      case 'Finalized':
        return 'badge status-badge status-finalized';
      case 'Completed':
        return 'badge status-badge status-completed';
      case 'InProgress':
        return 'badge status-badge status-in-progress';
      case 'SetupComplete':
        return 'badge status-badge status-setup';
      default:
        return 'badge status-badge status-setup';
    }
  };

  const formatStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      SetupComplete: 'Setup Complete',
      InProgress: 'In Progress',
      Completed: 'Completed',
      Finalized: 'Finalized',
    };
    return statusMap[status] || status;
  };

  return { getStatusBadgeClass, formatStatusText };
}
