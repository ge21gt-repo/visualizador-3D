export const data = {
    "dc:identifier": "21028d2e-53a5-45f8-b032-fadd7109dbdd",
    "dc:date": "2021-10-27T12:04:12",
    "dc:title": "Aréa de Preservação Permanente - Apiai",
    "dc:type": "feature",
    "dc:subject": [
        "gestão ambiental",
        "planejamento ambiental",
        "planejamento urbano",
        "áreas protegidas",
        "environment",
        "climatologyMeteorologyAtmosphere",
        "biota"
    ],
    "dc:format": [
        "Shapefile",
        "KML",
        "Shapefile",
        "KML"
    ],
    "dct:abstract": "Área protegida, coberta ou não por vegetação nativa, com a função ambiental de preservar os recursos hídricos, a paisagem, a estabilidade geológica e a biodiversidade, facilitar o fluxo gênico de fauna e flora, proteger o solo etc.",
    "dc:description": "Área protegida, coberta ou não por vegetação nativa, com a função ambiental de preservar os recursos hídricos, a paisagem, a estabilidade geológica e a biodiversidade, facilitar o fluxo gênico de fauna e flora, proteger o solo etc.",
    "dc:language": "por",
    "dc:source": "Download da informação na fonte, recorte a partir do limite do município e reprojeção para UTM.",
    "ows:BoundingBox": {
        "ows:LowerCorner": "-24.5798902199 -49.1240741767",
        "ows:UpperCorner": "-24.2600231098 -48.486634801",
        "$crs": "urn:ogc:def:crs:::EPSG:4326"
    },
    'dct:references': [
        {
            "#text": "http://datageo.ambiente.sp.gov.br/serviceTranslator/rest/getXml/IPT_Geoserver_WMS/Susc_MGM_ItapecericaDaSerra/1448385313994/wms",
            "$scheme": "urn:x-esri:specification:ServiceType:ArcIMS:Metadata:Server"
        },
        {
            "#text": "http://www.cprm.gov.br/suscetibilidade/Nota_Tecnica_Explicativa_Carta_Suscetibilidade.pdf",
            "$scheme": "urn:x-esri:specification:ServiceType:ArcIMS:Metadata:Server"
        },
        {
            "#text": "http://www.cprm.gov.br/suscetibilidade/ItapecericaDaSerra_Revisao03.pdf",
            "$scheme": "urn:x-esri:specification:ServiceType:ArcIMS:Metadata:Server"
        },
        {
            "#text": "http://www.cprm.gov.br/suscetibilidade/ipt_sp/SIG_ItapecericaDaSerra_SP.zip",
            "$scheme": "urn:x-esri:specification:ServiceType:ArcIMS:Metadata:Server"
        },
        {
            "#text": "https://datageo.ambiente.sp.gov.br/geoportal/csw?getxml=%7B1CFFAFD5-B02C-49E9-A568-1A65CBA23EE5%7D",
            "$scheme": "urn:x-esri:specification:ServiceType:ArcIMS:Metadata:Document"
        }
    ],
    "dc:URI": [
        {
            "#text": "http://redezee.datageo.ambiente.sp.gov.br/geoserver-pmpr/ows?service=wms&version=1.3.0&request=GetCapabilities",
            "$description": "Aréa de Preservação Permanente - Apiai",
            "$name": "apiai:app_apiai",
            "$protocol": "OGC:WMS-1.3.0-http-get-map"
        },
        {
            "#text": "http://redezee.datageo.ambiente.sp.gov.br/geoserver-pmpr/apiai/app_apiai/ows?service=wms&version=1.3.0&request=GetCapabilities",
            "$description": "Link WMS para consumo da camada em QGIS/ArcGIS",
            "$name": "Aréa de Preservação Permanente - Apiai",
            "$protocol": "WWW:LINK-1.0-http--link"
        },
        {
            "#text": "http://redezee.datageo.ambiente.sp.gov.br/geoserver-pmpr/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=apiai%3Aapp_apiai&outputFormat=SHAPE-ZIP",
            "$description": "Link para Download de Shapefile",
            "$name": "Limite do Estado de São Paulo",
            "$protocol": "WWW:DOWNLOAD-1.0-http--download"
        },
        {
            "#text": "http://redezee.datageo.ambiente.sp.gov.br/geoserver-pmpr/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=apiai%3Aapp_apiai&outputFormat=application%2Fvnd.google-earth.kml%2Bxml",
            "$description": "Link para formato KML",
            "$name": "Limite do Estado de São Paulo",
            "$protocol": "WWW:DOWNLOAD-1.0-http--download"
        },
        {
            "#text": "http://redezee.datageo.ambiente.sp.gov.br/geoserver-pmpr/wms?service=WMS&version=1.1.0&request=GetMap&layers=apiai%3Aapp_apiai&bbox=-49.1240741767%2C-24.5798902199%2C-48.486634801%2C-24.2600231098&width=550&height=350&srs=EPSG%3A4674&format=image%2Fpng",
            "$name": "Visualização"
        },
        {
            "#text": "http://redezee.datageo.ambiente.sp.gov.br/geoserver-pmpr/ows?service=WMS&request=GetLegendGraphic&format=image%2Fpng&width=20&height=20&layer=apiai%3Aapp_apiai&LEGEND_OPTIONS=dpi:300;forceLabels:on",
            "$name": "Legenda"
        }
    ],
    "$xmlns:dct": "http://purl.org/dc/terms/",
    "$xmlns:geonet": "http://www.fao.org/geonetwork",
    "$xmlns:ows": "http://www.opengis.net/ows",
    "$xmlns:dc": "http://purl.org/dc/elements/1.1/"
}

export type recordType = typeof data;


export const featureCollection = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.1",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3137,
                    -22.7116
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2203022,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200409012365-1",
                "ano_processo": "2020",
                "numero_processo": "000000005436",
                "situacao": ".1040 - Realizado Atendimento Ambiental - Sem Comparecimento do Autuado",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "21-07-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA NATIVA SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "12-04-2020",
                "numero_bol": "09042020012365",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "21-07-2021 15:54",
                "valor_mult": "3000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3137,
                    -22.7116,
                    -47.3137,
                    -22.7116
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.2",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2986,
                    -22.7444
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2204868,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200418019515-1",
                "ano_processo": "2020",
                "numero_processo": "000000006275",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "25-04-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA SILVESTRE SEM A DEVIDA PERMISSÃO DA AUTORIDADE COMPETENTE",
                "data_infracao": "25-04-2020",
                "numero_bol": "18042020019515",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "30-04-2020 12:47",
                "valor_mult": "8500",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2986,
                    -22.7444,
                    -47.2986,
                    -22.7444
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.3",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2403,
                    -22.7314
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2204993,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200423005824-2",
                "ano_processo": "2020",
                "numero_processo": "000000006333",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "04-08-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM PERÍODO PROIBIDO",
                "infracao": "PESCAR EM PERÍODO NO QUAL A PESCA SEJA PROIBIDA",
                "data_infracao": "23-04-2020",
                "numero_bol": "23042020005824",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "04-08-2021 14:40",
                "valor_mult": "1300",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2403,
                    -22.7314,
                    -47.2403,
                    -22.7314
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.4",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2403,
                    -22.7314
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2204992,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200423005824-1",
                "ano_processo": "2020",
                "numero_processo": "000000006332",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "21-07-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM PERÍODO PROIBIDO",
                "infracao": "PESCAR EM PERÍODO NO QUAL A PESCA SEJA PROIBIDA",
                "data_infracao": "23-04-2020",
                "numero_bol": "23042020005824",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "21-07-2021 09:20",
                "valor_mult": "1300",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2403,
                    -22.7314,
                    -47.2403,
                    -22.7314
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.5",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2403,
                    -22.7314
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2204991,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200423005824-3",
                "ano_processo": "2020",
                "numero_processo": "000000006331",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "23-04-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM PERÍODO PROIBIDO",
                "infracao": "PESCAR EM PERÍODO NO QUAL A PESCA SEJA PROIBIDA",
                "data_infracao": "23-04-2020",
                "numero_bol": "23042020005824",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "30-04-2020 17:43",
                "valor_mult": "1000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2403,
                    -22.7314,
                    -47.2403,
                    -22.7314
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.6",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210135,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-6",
                "ano_processo": "2020",
                "numero_processo": "000000008677",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:23",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.7",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210134,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-5",
                "ano_processo": "2020",
                "numero_processo": "000000008676",
                "situacao": ".1040 - Realizado Atendimento Ambiental - Sem Comparecimento do Autuado",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "06-08-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "06-08-2021 15:51",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.8",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210133,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-4",
                "ano_processo": "2020",
                "numero_processo": "000000008675",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:23",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.9",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210131,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-3",
                "ano_processo": "2020",
                "numero_processo": "000000008674",
                "situacao": "190 - AIA pago",
                "fase": "Concluído",
                "status": "AIA pago",
                "data_status": "09-08-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "09-08-2021 08:26",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.10",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210130,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-2",
                "ano_processo": "2020",
                "numero_processo": "000000008673",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.11",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210129,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-1",
                "ano_processo": "2020",
                "numero_processo": "000000008672",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.12",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210128,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-12",
                "ano_processo": "2020",
                "numero_processo": "000000008671",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.13",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210127,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-11",
                "ano_processo": "2020",
                "numero_processo": "000000008670",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.14",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210126,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-10",
                "ano_processo": "2020",
                "numero_processo": "000000008669",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.15",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210125,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-9",
                "ano_processo": "2020",
                "numero_processo": "000000008668",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.16",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210124,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-8",
                "ano_processo": "2020",
                "numero_processo": "000000008667",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.17",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210123,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-7",
                "ano_processo": "2020",
                "numero_processo": "000000008666",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.18",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210122,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-16",
                "ano_processo": "2020",
                "numero_processo": "000000008665",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "30-05-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 18:06",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.19",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210120,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-15",
                "ano_processo": "2020",
                "numero_processo": "000000008664",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "03-08-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "03-08-2021 09:24",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.20",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210119,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-14",
                "ano_processo": "2020",
                "numero_processo": "000000008663",
                "situacao": ".1040 - Realizado Atendimento Ambiental - Sem Comparecimento do Autuado",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "01-09-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "01-09-2021 11:47",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.21",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2853,
                    -22.6986
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210118,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008390-13",
                "ano_processo": "2020",
                "numero_processo": "000000008662",
                "situacao": ".1040 - Realizado Atendimento Ambiental - Sem Comparecimento do Autuado",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "01-09-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "30-05-2020",
                "numero_bol": "24052020008390",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "01-09-2021 10:53",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2853,
                    -22.6986,
                    -47.2853,
                    -22.6986
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.22",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210201,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-7",
                "ano_processo": "2020",
                "numero_processo": "000000008727",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:27",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.23",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210198,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-6",
                "ano_processo": "2020",
                "numero_processo": "000000008726",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:12",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.24",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210197,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-5",
                "ano_processo": "2020",
                "numero_processo": "000000008725",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "16-11-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "16-11-2020 14:05",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.25",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210196,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-4",
                "ano_processo": "2020",
                "numero_processo": "000000008724",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "16-11-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "16-11-2020 15:19",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.26",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210195,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-3",
                "ano_processo": "2020",
                "numero_processo": "000000008723",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "01-09-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "01-09-2021 15:33",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.27",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210194,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-2",
                "ano_processo": "2020",
                "numero_processo": "000000008722",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:12",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.28",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210193,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-13",
                "ano_processo": "2020",
                "numero_processo": "000000008721",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "05-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "05-10-2020 15:48",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.29",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210192,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-12",
                "ano_processo": "2020",
                "numero_processo": "000000008720",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "12-11-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "12-11-2020 14:23",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.30",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210191,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-11",
                "ano_processo": "2020",
                "numero_processo": "000000008719",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:12",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.31",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210190,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-10",
                "ano_processo": "2020",
                "numero_processo": "000000008718",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:12",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.32",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210189,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-9",
                "ano_processo": "2020",
                "numero_processo": "000000008717",
                "situacao": "190 - AIA pago",
                "fase": "Concluído",
                "status": "AIA pago",
                "data_status": "31-08-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "31-08-2021 10:12",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.33",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210188,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-8",
                "ano_processo": "2020",
                "numero_processo": "000000008716",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:00",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.34",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210187,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-19",
                "ano_processo": "2020",
                "numero_processo": "000000008715",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "14-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "14-10-2020 14:21",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.35",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210186,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-18",
                "ano_processo": "2020",
                "numero_processo": "000000008714",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:00",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.36",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210185,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-17",
                "ano_processo": "2020",
                "numero_processo": "000000008713",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "10-11-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "10-11-2020 13:45",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.37",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210184,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-16",
                "ano_processo": "2020",
                "numero_processo": "000000008712",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:00",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.38",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210183,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-15",
                "ano_processo": "2020",
                "numero_processo": "000000008711",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "14-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "14-10-2020 15:05",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.39",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210182,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-14",
                "ano_processo": "2020",
                "numero_processo": "000000008710",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "05-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "05-10-2020 15:39",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.40",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210181,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-21",
                "ano_processo": "2020",
                "numero_processo": "000000008709",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:00",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.41",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210180,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-20",
                "ano_processo": "2020",
                "numero_processo": "000000008708",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:00",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.42",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3281,
                    -22.7125
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2210179,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200524008359-1",
                "ano_processo": "2020",
                "numero_processo": "000000008707",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "02-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA ICTIOLÓGICA",
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "02-06-2020",
                "numero_bol": "24052020008359",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "02-06-2020 21:00",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3281,
                    -22.7125,
                    -47.3281,
                    -22.7125
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.43",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2894,
                    -22.7096
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2215395,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200618008160-1",
                "ano_processo": "2020",
                "numero_processo": "000000011081",
                "situacao": ".1100 - TCRA firmado",
                "fase": "Em análise",
                "status": "TCRA em andamento",
                "data_status": "14-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FLORA",
                "classe_infracao": "FLORA",
                "tipo_infracao": "INTERVENÇÃO EM APP - IMPEDIR, DIFICULTAR A REGENERAÇÃO NATURAL",
                "infracao": "IMPEDIR A REGENERAÇÃO NATURAL DE DEMAIS FORMAS DE VEGETAÇÃO NATURAL EM ÁREA DE PRESERVAÇÃO PERMANENTE",
                "data_infracao": "18-06-2020",
                "numero_bol": "18062020008160",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0.003",
                "area_total": "0",
                "data_atual": "14-10-2020 11:30",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2894,
                    -22.7096,
                    -47.2894,
                    -22.7096
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.44",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3144,
                    -22.7275
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2215382,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200618004064-1",
                "ano_processo": "2020",
                "numero_processo": "000000011072",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "20-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA SILVESTRE SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "20-06-2020",
                "numero_bol": "18062020004064",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "01-07-2020 15:08",
                "valor_mult": "2000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3144,
                    -22.7275,
                    -47.3144,
                    -22.7275
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.45",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3231,
                    -22.7466
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2218828,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200702011344-2",
                "ano_processo": "2020",
                "numero_processo": "000000011565",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "03-07-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA NATIVA SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "03-07-2020",
                "numero_bol": "02072020011344",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "09-07-2020 17:31",
                "valor_mult": "23500",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3231,
                    -22.7466,
                    -47.3231,
                    -22.7466
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.46",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3231,
                    -22.7464
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2218827,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200702011344-1",
                "ano_processo": "2020",
                "numero_processo": "000000011564",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "03-07-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "PRATICAR MAUS-TRATOS A ANIMAIS SILVESTRES",
                "infracao": "PRATICAR MAUS -TRATOS SILVESTRES",
                "data_infracao": "03-07-2020",
                "numero_bol": "02072020011344",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "09-07-2020 17:31",
                "valor_mult": "150000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3231,
                    -22.7464,
                    -47.3231,
                    -22.7464
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.47",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3334,
                    -22.7401
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2221199,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "000000012597/2020",
                "ano_processo": "2020",
                "numero_processo": "000000012597",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "20-07-2020",
                "natureza": null,
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "20-07-2020",
                "numero_bol": null,
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": null,
                "data_atual": "22-07-2020 14:31",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Sim",
                "bbox": [
                    -47.3334,
                    -22.7401,
                    -47.3334,
                    -22.7401
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.48",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3309,
                    -22.7422
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2221198,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "000000012596/2020",
                "ano_processo": "2020",
                "numero_processo": "000000012596",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "20-07-2020",
                "natureza": null,
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "20-07-2020",
                "numero_bol": null,
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": null,
                "data_atual": "22-07-2020 14:31",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Sim",
                "bbox": [
                    -47.3309,
                    -22.7422,
                    -47.3309,
                    -22.7422
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.49",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3322,
                    -22.7386
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2221197,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "000000012595/2020",
                "ano_processo": "2020",
                "numero_processo": "000000012595",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "20-07-2020",
                "natureza": null,
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "20-07-2020",
                "numero_bol": null,
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": null,
                "data_atual": "22-07-2020 14:31",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Sim",
                "bbox": [
                    -47.3322,
                    -22.7386,
                    -47.3322,
                    -22.7386
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.50",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.334,
                    -22.7412
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2221196,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "000000012594/2020",
                "ano_processo": "2020",
                "numero_processo": "000000012594",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "20-07-2020",
                "natureza": null,
                "classe_infracao": "PESCA",
                "tipo_infracao": "PESCAR EM LOCAL PROIBIDO",
                "infracao": "PESCAR EM LUGARES INTERDITADOS POR ÓRGÃO COMPETENTE",
                "data_infracao": "20-07-2020",
                "numero_bol": null,
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": null,
                "data_atual": "22-07-2020 14:31",
                "valor_mult": "700",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Sim",
                "bbox": [
                    -47.334,
                    -22.7412,
                    -47.334,
                    -22.7412
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.51",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2445,
                    -22.6852
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2213817,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200614011079-1",
                "ano_processo": "2020",
                "numero_processo": "000000010381",
                "situacao": "Lavrado AIA",
                "fase": "Em análise",
                "status": "Aguarda atendimento ambiental",
                "data_status": "18-06-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FLORA",
                "classe_infracao": "FLORA",
                "tipo_infracao": "INTERVENÇÃO EM APP - DESTRUIR, DANIFICAR, UTILIZAR VEGETAÇÃO",
                "infracao": "DESTRUIR, EM ÁREA CONSIDERADA DE PRESERVAÇÃO PERMANENTE DEMAIS FORMAS DE VEGETAÇÃO NATURAL SEM AUTORIZAÇÃO DO ÓRGÃO COMPETENTE, QUANDO EXIGÍVEL",
                "data_infracao": "18-06-2020",
                "numero_bol": "14062020011079",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0.03",
                "area_total": "1",
                "data_atual": "23-06-2020 14:44",
                "valor_mult": null,
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2445,
                    -22.6852,
                    -47.2445,
                    -22.6852
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.52",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3591,
                    -22.7245
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2227383,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200810008131-1",
                "ano_processo": "2020",
                "numero_processo": "000000014766",
                "situacao": "190 - AIA pago",
                "fase": "Concluído",
                "status": "AIA pago",
                "data_status": "12-01-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA NATIVA SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "16-08-2020",
                "numero_bol": "10082020008131",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "12-01-2021 08:05",
                "valor_mult": "500",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3591,
                    -22.7245,
                    -47.3591,
                    -22.7245
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.53",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2861,
                    -22.7333
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2231529,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200825002572-3",
                "ano_processo": "2020",
                "numero_processo": "000000016305",
                "situacao": ".1040 - Realizado Atendimento Ambiental - Sem Comparecimento do Autuado",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "20-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "PRATICAR MAUS-TRATOS A ANIMAIS DOMÉSTICOS",
                "infracao": "PRATICAR MAUS -TRATOS DOMÉSTICOS",
                "data_infracao": "27-08-2020",
                "numero_bol": "25082020002572",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "20-10-2020 10:46",
                "valor_mult": "117000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2861,
                    -22.7333,
                    -47.2861,
                    -22.7333
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.54",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2861,
                    -22.7333
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2231528,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200825002572-2",
                "ano_processo": "2020",
                "numero_processo": "000000016304",
                "situacao": ".1030 - Realizado Atendimento Ambiental - Sem Conciliação",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "20-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "PRATICAR MAUS-TRATOS A ANIMAIS DOMÉSTICOS",
                "infracao": "PRATICAR MAUS -TRATOS DOMÉSTICOS",
                "data_infracao": "27-08-2020",
                "numero_bol": "25082020002572",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "20-10-2020 10:17",
                "valor_mult": "117000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2861,
                    -22.7333,
                    -47.2861,
                    -22.7333
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.55",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2861,
                    -22.7333
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2231527,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200825002572-1",
                "ano_processo": "2020",
                "numero_processo": "000000016303",
                "situacao": ".1030 - Realizado Atendimento Ambiental - Sem Conciliação",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "15-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "PRATICAR MAUS-TRATOS A ANIMAIS DOMÉSTICOS",
                "infracao": "PRATICAR MAUS -TRATOS DOMÉSTICOS",
                "data_infracao": "27-08-2020",
                "numero_bol": "25082020002572",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "15-10-2020 15:58",
                "valor_mult": "117000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2861,
                    -22.7333,
                    -47.2861,
                    -22.7333
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.56",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2949,
                    -22.7093
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2228851,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200814005919-1",
                "ano_processo": "2020",
                "numero_processo": "000000015291",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "13-10-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA NATIVA SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "18-08-2020",
                "numero_bol": "14082020005919",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "13-10-2020 15:37",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2949,
                    -22.7093,
                    -47.2949,
                    -22.7093
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.57",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2894,
                    -22.6953
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2232800,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200916005214-1",
                "ano_processo": "2020",
                "numero_processo": "000000016788",
                "situacao": ".1040 - Realizado Atendimento Ambiental - Sem Comparecimento do Autuado",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "10-11-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FLORA",
                "classe_infracao": "FLORA",
                "tipo_infracao": "EXPLORAR OU DANIFICAR VEGETAÇÃO FORA DE RESERVA LEGAL",
                "infracao": "DANIFICAR, FORA DE RESERVA LEGAL AVERBADA, DE DOMÍNIO PÚBLICO OU PRIVADO QUALQUER TIPO DE VEGETAÇÃO NATIVA SEM APROVAÇÃO PRÉVIA DO ÓRGÃO AMBIENTAL COMPETENTE",
                "data_infracao": "17-09-2020",
                "numero_bol": "16092020005214",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0.0002",
                "area_total": "0.003",
                "data_atual": "10-11-2020 15:23",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2894,
                    -22.6953,
                    -47.2894,
                    -22.6953
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.58",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3406,
                    -22.7753
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2234884,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200910004300-2",
                "ano_processo": "2020",
                "numero_processo": "000000017571",
                "situacao": "190 - AIA pago",
                "fase": "Concluído",
                "status": "AIA pago",
                "data_status": "27-07-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "PRATICAR MAUS-TRATOS A ANIMAIS SILVESTRES",
                "infracao": "PRATICAR MAUS -TRATOS SILVESTRES",
                "data_infracao": "26-09-2020",
                "numero_bol": "10092020004300",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "27-07-2021 08:32",
                "valor_mult": "3000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3406,
                    -22.7753,
                    -47.3406,
                    -22.7753
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.59",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3406,
                    -22.7753
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2234883,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20200910004300-1",
                "ano_processo": "2020",
                "numero_processo": "000000017570",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "24-11-2020",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA NATIVA SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "26-09-2020",
                "numero_bol": "10092020004300",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "24-11-2020 13:50",
                "valor_mult": "0",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3406,
                    -22.7753,
                    -47.3406,
                    -22.7753
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.60",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2628,
                    -22.7264
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2250585,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20201019009310-1",
                "ano_processo": "2020",
                "numero_processo": "000000022415",
                "situacao": ".1020 - Realizado Atendimento Ambiental - Obtida Conciliação",
                "fase": "Em análise",
                "status": "Aguarda cumprimento das obrigações",
                "data_status": "22-04-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA SILVESTRE SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "22-11-2020",
                "numero_bol": "19102020009310",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "22-04-2021 10:20",
                "valor_mult": "2500",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2628,
                    -22.7264,
                    -47.2628,
                    -22.7264
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.61",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3081,
                    -22.7136
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2250583,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20201106005514-1",
                "ano_processo": "2020",
                "numero_processo": "000000022413",
                "situacao": ".1040 - Realizado Atendimento Ambiental - Sem Comparecimento do Autuado",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "04-02-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA NATIVA SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "30-11-2020",
                "numero_bol": "06112020005514",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "04-02-2021 13:49",
                "valor_mult": "6000",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3081,
                    -22.7136,
                    -47.3081,
                    -22.7136
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.62",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.3403,
                    -22.7344
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2250580,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20201106009394-1",
                "ano_processo": "2020",
                "numero_processo": "000000022410",
                "situacao": ".1030 - Realizado Atendimento Ambiental - Sem Conciliação",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "31-05-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO LARVAS DA FAUNA SILVESTRE SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "26-11-2020",
                "numero_bol": "06112020009394",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "31-05-2021 15:22",
                "valor_mult": "3500",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.3403,
                    -22.7344,
                    -47.3403,
                    -22.7344
                ]
            }
        },
        {
            "type": "Feature",
            "id": "IND61_pontos_autos_infracao_2020_americana.63",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    -47.2389,
                    -22.7389
                ]
            },
            "geometry_name": "geom",
            "properties": {
                "nis": 2253478,
                "categoria": "AIA - AUTO DE INFRAÇÃO AMBIENTAL",
                "sigra": "AIAe",
                "num_auto_infracao": "20201207009493-1",
                "ano_processo": "2020",
                "numero_processo": "000000023609",
                "situacao": ".1030 - Realizado Atendimento Ambiental - Sem Conciliação",
                "fase": "Em análise",
                "status": "Aguarda defesa",
                "data_status": "19-01-2021",
                "natureza": "DEGRADAÇÃO AMBIENTAL - CONTRA A FAUNA",
                "classe_infracao": "FAUNA",
                "tipo_infracao": "ADQUIRIR, GUARDAR, TER EM CATIVEIRO OU DEPÓSITO FAUNA",
                "infracao": "TER EM CATIVEIRO ESPÉCIMES DA FAUNA SILVESTRE SEM AUTORIZAÇÃO DA AUTORIDADE COMPETENTE.",
                "data_infracao": "19-12-2020",
                "numero_bol": "07122020009493",
                "cod_ibge": "3501608",
                "municipio": "AMERICANA",
                "area_degradada": "0",
                "area_total": "0",
                "data_atual": "19-01-2021 13:54",
                "valor_mult": "9500",
                "nome_ugrhi": "05 - PIRACICABA/CAPIVARI/JUNDIAÍ",
                "unidade": "CFB/DGR/CTR1 - Centro Técnico Regional 1 - Campinas",
                "sede": "Não",
                "bbox": [
                    -47.2389,
                    -22.7389,
                    -47.2389,
                    -22.7389
                ]
            }
        }
    ],
    "totalFeatures": 63,
    "numberMatched": 63,
    "numberReturned": 63,
    "timeStamp": "2024-06-10T13:32:33.561Z",
    "crs": {
        "type": "name",
        "properties": {
            "name": "urn:ogc:def:crs:EPSG::4674"
        }
    },
    "bbox": [
        -22.7753,
        -47.3591,
        -22.6852,
        -47.2389
    ]
}