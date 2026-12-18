import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ocurrió un error inesperado.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F4] text-[#181A17] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5DEC9] rounded-xl p-8 text-center shadow-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B81D24] font-semibold mb-3">
              Casa Herrera Hoteles
            </p>
            <h2 className="text-2xl font-display font-semibold mb-3">
              Algo interrumpió la vista actual
            </h2>
            <p className="text-sm text-[#4A4F48] mb-6 leading-relaxed">
              {this.state.message.startsWith('{')
                ? 'No cuentas con permisos suficientes para esta operación o la sesión ha expirado.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0E3B22] text-[#FAF8F4] text-sm font-medium rounded-lg hover:bg-[#092716] transition-colors cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
