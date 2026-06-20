tailwind.config = {
    theme: {
        extend: {
            colors: {
                teal: 'var(--teal)',
                orange: 'var(--orange)',
                cyan: 'var(--cyan)',
                white: 'var(--white)',
                tealDark: 'var(--teal-dark)',
                orangeDark: 'var(--orange-dark)',
                textDark: 'var(--text-dark)',
                textMuted: 'var(--text-muted)',
                bgMain: 'var(--bg-main)',
                bgCard: 'var(--bg-card)',
                borderLight: 'var(--border-light)'
            },
            fontFamily: { sans: ['Inter', 'sans-serif'] },
            boxShadow: {
                sm: 'var(--shadow-sm)',
                md: 'var(--shadow-md)',
                hover: 'var(--shadow-hover)',
            }
        }
    }
}