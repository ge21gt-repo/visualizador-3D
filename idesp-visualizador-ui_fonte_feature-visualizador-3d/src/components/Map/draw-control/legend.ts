/* eslint-disable @typescript-eslint/no-explicit-any */
(L as any).drawLocal = {
    draw: {
        "toolbar": {
            "actions": {
                "title": "Cancelar desenho",
                "text": "Cancelar"
            },
            "finish": {
                "title": "Finalizar desenho",
                "text": "Finalizar"
            },
            "undo": {
                "title": "Deletar último ponto desenhado",
                "text": "Delete último ponto"
            },
            "buttons": {
                "circle": "Desenhar circulo",
                "circlemarker": "Desenhar circulo",
                "marker": "Desenhar marcador",
                "polygon": "Iniciar polígono",
                "polyline": "Desenhar linha",
                "rectangle": "Desenhar retângulo"
            }
        },
        "handlers": {
            "circle": {
                "tooltip": {
                    "start": "Clique e arraste para desenhar circulo."
                },
                "radius": "Raio"
            },
            "circlemarker": {
                "tooltip": {
                    "start": "Clique no mapa para colocar o marcador do círculo."
                }
            },
            "marker": {
                "tooltip": {
                    "start": "Clique no mapa para colocar marcador."
                }
            },
            "polygon": {
                "tooltip": {
                    "start": "Clique para começar a desenhar, ou tecla esc para cancelar.",
                    "cont": "Clique para continuar desenhando, ou tecla esc para cancelar.",
                    "end": "Clique no primeiro ponto para fechar, ou tecla esc para cancelar."
                }
            },
            "polyline": {
                "error": "<strong>Error:</strong> As bordas de forma não podem atravessar!",
                "tooltip": {
                    "start": "Clique para começar a linha de desenho.",
                    "cont": "Clique para continuar desenhando a linha.",
                    "end": "Clique no último ponto para terminar a linha."
                }
            },
            "rectangle": {
                "tooltip": {
                    "start": "Clique e arraste para desenhar retângulo."
                }
            },
            "simpleshape": {
                "tooltip": {
                    "end": "Libere o mouse para terminar desenho."
                }
            }
        }
    },
    edit: {
        "toolbar": {
            "actions": {
                "save": {
                    "title": "Salvar alterações",
                    "text": "Salvar"
                },
                "cancel": {
                    "title": "Cancelar a edição, e descartar todas as mudanças",
                    "text": "Cancelar"
                },
                "clearAll": {
                    "title": "Limpe todas as polígono",
                    "text": "Limpar tudo"
                }
            },
            "buttons": {
                "edit": "Editar polígono",
                "editDisabled": "Sem polígono para editar",
                "remove": "Excluir polígono",
                "removeDisabled": "Sem polígono para excluir"
            }
        },
        "handlers": {
            "edit": {
                "tooltip": {
                    "text": "Arrastar as alças ou marcadores para editar recursos.",
                    "subtext": "Clique em Cancelar para desfazer mudanças."
                }
            },
            "remove": {
                "tooltip": {
                    "text": "Clique em um recurso para remover."
                }
            }
        }
    }
}