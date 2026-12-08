import { extendTheme } from '@mui/joy/styles'

const theme = extendTheme({
  colorSchemes: {
    light: {
      palette: {
        background: {
          body: '#f5f7fa',
        },
      },
    },
    dark: {
      palette: {
        neutral: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
        background: {
          body: '#141414',
          surface: '#1c1c1c',
        },
      },
    },
  },
  components: {
    JoyButton: {
      defaultProps: {
        size: 'sm',
      },
    },
    JoyIconButton: {
      defaultProps: {
        size: 'sm',
      },
    },
  },
})

export default theme
