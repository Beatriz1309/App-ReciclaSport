import { StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';

export const SharedStyles = StyleSheet.create({
  primarySafeArea: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  roundedSheetWhite: {
    flex: 1,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  centerStateBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryPillButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPillButtonText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
