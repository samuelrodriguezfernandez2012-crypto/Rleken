import React from 'react';
import {Composition, Still} from 'remotion';
import {MentirasShort, DURATION_S as D_MENTIRAS} from './videos/mentiras/Main';
import {Thumbnail} from './videos/mentiras/Thumbnail';
import {ReflejoShort, ReflejoThumb, DURATION_S as D_REFLEJO} from './videos/reflejo/Main';
import {MentesShort, MentesThumb, DURATION_S as D_MENTES} from './videos/mentes/Main';
import {TierraShort, TierraThumb, DURATION_S as D_TIERRA} from './videos/tierra/Main';
import {CharacterTest} from './tests/CharacterTest';
import {CinematicTest} from './tests/CinematicTest';
import {SolShort, SolThumb, DURATION_S as D_SOL} from './videos/sol/Main';
import {DuplicarShort, DuplicarThumb, DURATION_S as D_DUP} from './videos/duplicar/Main';
import {Largo1, DURATION_S as D_LARGO1} from './videos/largo1/Main';
import {Largo1Thumb, Largo1ThumbV2} from './videos/largo1/Thumb';
import {ParpadeoShort, ParpadeoThumb, DURATION_S as D_PARP} from './videos/parpadeo/Main';
import {AgujeroShort, AgujeroThumb, DURATION_S as D_AGU} from './videos/agujero/Main';
import {Gta6Short, Gta6Thumb, DURATION_S as D_GTA} from './videos/gta6/Main';
import {FuturoLargo, FuturoThumb, DURATION_S as D_FUT} from './videos/futuro/Main';
import {Nivel0Short, Nivel0Thumb, DURATION_S as D_N0} from './videos/nivel0/Main';
import {FuerteLargo, FuerteThumb, DURATION_S as D_FU} from './videos/fuerte/Main';
import {LunaShort, LunaThumb, DURATION_S as D_LUNA} from './videos/luna/Main';
import {DobleShort, DobleThumb, DURATION_S as D_DOB} from './videos/doble/Main';
import {Nivel0Largo, Nivel0LargoThumb, DURATION_S as D_N0L} from './videos/nivel0largo/Main';
import {OceanosShort, OceanosThumb, DURATION_S as D_OCE} from './videos/oceanos/Main';
import {NombreShort, NombreThumb, DURATION_S as D_NOM} from './videos/nombre/Main';
import {PresenteShort, PresenteThumb, DURATION_S as D_PRE} from './videos/presente/Main';
import {TiempoShort, TiempoThumb, DURATION_S as D_TIE} from './videos/tiempo/Main';
import {InsomnioShort, InsomnioThumb, DURATION_S as D_INS} from './videos/insomnio/Main';
import {AguaShort, AguaThumb, DURATION_S as D_AGU} from './videos/agua/Main';
import {EspacioShort, EspacioThumb, DURATION_S as D_ESP} from './videos/espacio/Main';
import {LimitesLargo, LimitesLargoThumb, DURATION_S as D_LIM} from './videos/limites/Main';
import {MarShort, MarThumb, DURATION_S as D_MAR} from './videos/mar/Main';
import {RapidoShort, RapidoThumb, DURATION_S as D_RAP} from './videos/rapido/Main';
import {MarteShort, MarteThumb, DURATION_S as D_MRT} from './videos/marte/Main';
import {SaltoShort, SaltoThumb, DURATION_S as D_SAL} from './videos/salto/Main';
import {VolcanShort, VolcanThumb, DURATION_S as D_VOL} from './videos/volcan/Main';
import {AniosShort, AniosThumb, DURATION_S as D_ANI} from './videos/anios/Main';
import {Gta19Short, Gta19Thumb, DURATION_S as D_G19} from './videos/gta19/Main';
import {InventaShort, InventaThumb, DURATION_S as D_INV} from './videos/inventa/Main';
import {Test3D} from './videos/td/Test';
import {RuedaShort, RuedaThumb, DURATION_S as D_RUE} from './videos/rueda/Main';
import {RuedaIAShort, RuedaIAThumb, DURATION_S as D_RIA} from './videos/rueda/IA';
import {AvionIAShort, AvionIAThumb, AvionEsqShort, AvionEsqThumb, AvionMovShort, DURATION_S as D_AVI} from './videos/avion/IA';
import {CongelaShort, CongelaThumb, DURATION_S as D_CON} from './videos/congela/Main';
import {GtaHoyShort, GtaHoyThumb, DURATION_S as D_GH} from './videos/gtahoy/Main';
import {GtaFloridaShort, GtaFloridaThumb, DURATION_S as D_GF} from './videos/gtaflorida/Main';
import {GtaEggsShort, GtaEggsThumb, DURATION_S as D_GE} from './videos/gtaeggs/Main';
import {GtaLeakShort, GtaLeakThumb, DURATION_S as D_GL} from './videos/gtaleak/Main';
import {GtaHoyEnShort, GtaHoyEnThumb, DURATION_S as D_GHE} from './videos/gtahoyen/Main';
import {GtaLeakEnShort, GtaLeakEnThumb, DURATION_S as D_GLE} from './videos/gtaleaken/Main';
import {GtaTrucosShort, GtaTrucosThumb, DURATION_S as D_GTR} from './videos/gtatrucos/Main';
import {GtaTipsEnShort, GtaTipsEnThumb, DURATION_S as D_GTE} from './videos/gtatipsen/Main';
import {GtaRealShort, GtaRealThumb, DURATION_S as D_GRE} from './videos/gtareal/Main';
import {VenusShort, VenusThumb, DURATION_S as D_VEN} from './videos/venus/Main';
import {GtaTrucos2Short, GtaTrucos2Thumb, DURATION_S as D_GT2} from './videos/gtatrucos2/Main';
import {JupiterShort, JupiterThumb, DURATION_S as D_JUP} from './videos/jupiter/Main';
import {AntartidaShort, AntartidaThumb, DURATION_S as D_ANT} from './videos/antartida/Main';
import {GtaSecretosShort, GtaSecretosThumb, DURATION_S as D_GSEC} from './videos/gtasecretos/Main';
import {GtaRicoShort, GtaRicoThumb, DURATION_S as D_GRIC} from './videos/gtarico/Main';
import {GtaSecretosEnShort, GtaSecretosEnThumb, DURATION_S as D_GSEN} from './videos/gtasecretosen/Main';
import {GtaTrucos3Short, GtaTrucos3Thumb, DURATION_S as D_GTR3} from './videos/gtatrucos3/Main';
import {HuracanShort, HuracanThumb, DURATION_S as D_HUR} from './videos/huracan/Main';
import {EverestShort, EverestThumb, DURATION_S as D_EVE} from './videos/everest/Main';
import {GtaTrucos4Short, GtaTrucos4Thumb, DURATION_S as D_GTR4} from './videos/gtatrucos4/Main';
import {NegroShort, NegroThumb, DURATION_S as D_NEG} from './videos/negro/Main';
import {GtaTrucos5Short, GtaTrucos5Thumb, DURATION_S as D_GTR5} from './videos/gtatrucos5/Main';
import {ObbyShort, ObbyThumb, DURATION_S as D_OBBY} from './videos/obby/Main';
import {SaharaShort, SaharaThumb, DURATION_S as D_SAH} from './videos/sahara/Main';
import {CumpleShort, CumpleThumb, DURATION_S as D_CUM} from './videos/cumple/Main';
import {MiniShort, MiniThumb, DURATION_S as D_MINI} from './videos/mini/Main';
import {GtaSecretos2Short, GtaSecretos2Thumb, DURATION_S as D_GS2} from './videos/gtasecretos2/Main';
import {ObbyEnShort, ObbyEnThumb, DURATION_S as D_OBEN} from './videos/obbyen/Main';
import {NeveraShort, NeveraThumb, DURATION_S as D_NEV} from './videos/nevera/Main';
import {GatitaShort, GatitaThumb, GatitaThumb2, GatitaP1, GatitaP2, P1_DURATION_S as D_GAT1, P2_DURATION_S as D_GAT2, DURATION_S as D_GAT} from './videos/gatita/Main';
import {SaltarShort, SaltarThumb, SALTAR_DUR} from './videos/saltar/Main';
import {NoviaShort, NoviaThumb, NOVIA_DUR} from './videos/novia/Main';
import {GtaTrucos6Short, GtaTrucos6Thumb, DURATION_S as GTATRUCOS6_DUR} from './videos/gtatrucos6/Main';
import {RegaloShort, RegaloThumb, REGALO_DUR} from './videos/regalo/Main';
import {ArbolShort, ArbolThumb, ARBOL_DUR} from './videos/arbol/Main';
import {AlpinoShort, Alpino2Short, Alpino3Short, Alpino4Short, ALPINO_DUR} from './videos/alpino/Main';
import {HachikoShort, HachikoThumb, HACHIKO_DUR} from './videos/hachiko/Main';
import {TogoShort, TogoThumb, TOGO_DUR} from './videos/togo/Main';
import {Muralla2Short, Muralla2EsShort, Muralla2EsThumb, Muralla2Thumb, MURALLA2_DUR} from './videos/muralla2/Main';
import {NieveShort, PerroShort, BiciShort, NieveThumb, PerroThumb, BiciThumb, GatoShort, GatoThumb, SkateShort, SkateThumb, PizzaShort, PizzaThumb, SnowShort, SnowThumb, PezShort, PezThumb, DronShort, DronThumb, HoverShort, HoverThumb, DerechosShort, DerechosThumb, hussDur} from './videos/huss/Main';
import {AmigoShort, AmigoThumb, AMIGO_DUR} from './videos/amigo/Main';
import {TornadoShort, TornadoThumb, DURATION_S as TORNADO_DUR} from './videos/tornado/Main';
import {RayoShort, RayoThumb, DURATION_S as RAYO_DUR} from './videos/rayo/Main';
import {AvalanchaShort, AvalanchaThumb, DURATION_S as AVA_DUR} from './videos/avalancha/Main';
import {ArenasShort, ArenasThumb, DURATION_S as ARE_DUR} from './videos/arenas/Main';
import {TsunamiShort, TsunamiThumb, DURATION_S as TSU_DUR} from './videos/tsunami/Main';
import {IncendioShort, IncendioThumb, DURATION_S as INC_DUR} from './videos/incendio/Main';
import {TerremotoShort, TerremotoThumb, DURATION_S as TER_DUR} from './videos/terremoto/Main';
import {MeteoritoShort, MeteoritoThumb, DURATION_S as MET_DUR} from './videos/meteorito/Main';
import {LagoShort, LagoThumb, DURATION_S as LAGO_DUR} from './videos/lago/Main';
import {OscuridadShort, OscuridadThumb, DURATION_S as OSC_DUR} from './videos/oscuridad/Main';
import {SelvaShort, SelvaThumb, DURATION_S as SELVA_DUR} from './videos/selva/Main';
import {DerivaShort, DerivaThumb, DURATION_S as DERIVA_DUR} from './videos/deriva/Main';
import {MinaShort, MinaThumb, DURATION_S as MINA_DUR} from './videos/mina/Main';
import {IslaShort, IslaThumb, DURATION_S as ISLA_DUR} from './videos/isla/Main';
import {HundidoShort, HundidoThumb, DURATION_S as HUNDIDO_DUR} from './videos/hundido/Main';
import {AscensorShort, AscensorThumb, DURATION_S as ASCENSOR_DUR} from './videos/ascensor/Main';
import {NeutronesShort, NeutronesThumb, DURATION_S as NEUTRONES_DUR} from './videos/neutrones/Main';
import {DentroSolShort, DentroSolThumb, DURATION_S as DENTROSOL_DUR} from './videos/dentrosol/Main';
import {MurallaShort, MurallaThumb, MurallaEsShort, MurallaEsThumb, MURALLA_DUR} from './videos/muralla/Main';
import {PuebloShort, PuebloThumb, PUEBLO_DUR, PuebloEnShort, PuebloEnThumb, PUEBLOEN_DUR} from './videos/pueblo/Main';
import {FPS, W, H} from './fx';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="MentirasShort" component={MentirasShort} durationInFrames={Math.round(D_MENTIRAS * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Thumbnail" component={Thumbnail} width={W} height={H} />
    <Composition id="ReflejoShort" component={ReflejoShort} durationInFrames={Math.round(D_REFLEJO * FPS)} fps={FPS} width={W} height={H} />
    <Still id="ReflejoThumb" component={ReflejoThumb} width={W} height={H} />
    <Composition id="MentesShort" component={MentesShort} durationInFrames={Math.round(D_MENTES * FPS)} fps={FPS} width={W} height={H} />
    <Still id="MentesThumb" component={MentesThumb} width={W} height={H} />
    <Composition id="TierraShort" component={TierraShort} durationInFrames={Math.round(D_TIERRA * FPS)} fps={FPS} width={W} height={H} />
    <Still id="TierraThumb" component={TierraThumb} width={W} height={H} />
    <Composition id="Largo1" component={Largo1} durationInFrames={D_LARGO1 * FPS} fps={FPS} width={1920} height={1080} />
    <Still id="Largo1Thumb" component={Largo1Thumb} width={1280} height={720} />
    <Still id="Largo1ThumbV2" component={Largo1ThumbV2} width={1280} height={720} />
    <Composition id="DuplicarShort" component={DuplicarShort} durationInFrames={Math.round(D_DUP * FPS)} fps={FPS} width={W} height={H} />
    <Still id="DuplicarThumb" component={DuplicarThumb} width={W} height={H} />
    <Composition id="SolShort" component={SolShort} durationInFrames={Math.round(D_SOL * FPS)} fps={FPS} width={W} height={H} />
    <Still id="SolThumb" component={SolThumb} width={W} height={H} />
    <Composition id="ParpadeoShort" component={ParpadeoShort} durationInFrames={Math.round(D_PARP * FPS)} fps={FPS} width={W} height={H} />
    <Still id="ParpadeoThumb" component={ParpadeoThumb} width={W} height={H} />
    <Composition id="AgujeroShort" component={AgujeroShort} durationInFrames={Math.round(D_AGU * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AgujeroThumb" component={AgujeroThumb} width={W} height={H} />
    <Composition id="Gta6Short" component={Gta6Short} durationInFrames={Math.round(D_GTA * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Gta6Thumb" component={Gta6Thumb} width={W} height={H} />
    <Composition id="FuturoLargo" component={FuturoLargo} durationInFrames={D_FUT * FPS} fps={FPS} width={1920} height={1080} />
    <Still id="FuturoThumb" component={FuturoThumb} width={1280} height={720} />
    <Composition id="Nivel0Short" component={Nivel0Short} durationInFrames={Math.round(D_N0 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Nivel0Thumb" component={Nivel0Thumb} width={W} height={H} />
    <Composition id="FuerteLargo" component={FuerteLargo} durationInFrames={D_FU * FPS} fps={FPS} width={1920} height={1080} />
    <Still id="FuerteThumb" component={FuerteThumb} width={1280} height={720} />
    <Composition id="LunaShort" component={LunaShort} durationInFrames={Math.round(D_LUNA * FPS)} fps={FPS} width={W} height={H} />
    <Still id="LunaThumb" component={LunaThumb} width={W} height={H} />
    <Composition id="DobleShort" component={DobleShort} durationInFrames={Math.round(D_DOB * FPS)} fps={FPS} width={W} height={H} />
    <Still id="DobleThumb" component={DobleThumb} width={W} height={H} />
    <Composition id="Nivel0Largo" component={Nivel0Largo} durationInFrames={D_N0L * FPS} fps={FPS} width={1920} height={1080} />
    <Still id="Nivel0LargoThumb" component={Nivel0LargoThumb} width={1280} height={720} />
    <Composition id="OceanosShort" component={OceanosShort} durationInFrames={Math.round(D_OCE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="OceanosThumb" component={OceanosThumb} width={W} height={H} />
    <Composition id="NombreShort" component={NombreShort} durationInFrames={Math.round(D_NOM * FPS)} fps={FPS} width={W} height={H} />
    <Still id="NombreThumb" component={NombreThumb} width={W} height={H} />
    <Composition id="PresenteShort" component={PresenteShort} durationInFrames={Math.round(D_PRE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="PresenteThumb" component={PresenteThumb} width={W} height={H} />
    <Composition id="TiempoShort" component={TiempoShort} durationInFrames={Math.round(D_TIE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="TiempoThumb" component={TiempoThumb} width={W} height={H} />
    <Composition id="InsomnioShort" component={InsomnioShort} durationInFrames={Math.round(D_INS * FPS)} fps={FPS} width={W} height={H} />
    <Still id="InsomnioThumb" component={InsomnioThumb} width={W} height={H} />
    <Composition id="AguaShort" component={AguaShort} durationInFrames={Math.round(D_AGU * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AguaThumb" component={AguaThumb} width={W} height={H} />
    <Composition id="EspacioShort" component={EspacioShort} durationInFrames={Math.round(D_ESP * FPS)} fps={FPS} width={W} height={H} />
    <Still id="EspacioThumb" component={EspacioThumb} width={W} height={H} />
    <Composition id="LimitesLargo" component={LimitesLargo} durationInFrames={Math.round(D_LIM * FPS)} fps={FPS} width={1920} height={1080} />
    <Still id="LimitesLargoThumb" component={LimitesLargoThumb} width={1280} height={720} />
    <Composition id="MarShort" component={MarShort} durationInFrames={Math.round(D_MAR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="MarThumb" component={MarThumb} width={W} height={H} />
    <Composition id="RapidoShort" component={RapidoShort} durationInFrames={Math.round(D_RAP * FPS)} fps={FPS} width={W} height={H} />
    <Still id="RapidoThumb" component={RapidoThumb} width={W} height={H} />
    <Composition id="MarteShort" component={MarteShort} durationInFrames={Math.round(D_MRT * FPS)} fps={FPS} width={W} height={H} />
    <Still id="MarteThumb" component={MarteThumb} width={W} height={H} />
    <Composition id="SaltoShort" component={SaltoShort} durationInFrames={Math.round(D_SAL * FPS)} fps={FPS} width={W} height={H} />
    <Still id="SaltoThumb" component={SaltoThumb} width={W} height={H} />
    <Composition id="VolcanShort" component={VolcanShort} durationInFrames={Math.round(D_VOL * FPS)} fps={FPS} width={W} height={H} />
    <Still id="VolcanThumb" component={VolcanThumb} width={W} height={H} />
    <Composition id="AniosShort" component={AniosShort} durationInFrames={Math.round(D_ANI * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AniosThumb" component={AniosThumb} width={W} height={H} />
    <Composition id="Gta19Short" component={Gta19Short} durationInFrames={Math.round(D_G19 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Gta19Thumb" component={Gta19Thumb} width={W} height={H} />
    <Composition id="InventaShort" component={InventaShort} durationInFrames={Math.round(D_INV * FPS)} fps={FPS} width={W} height={H} />
    <Still id="InventaThumb" component={InventaThumb} width={W} height={H} />
    <Still id="Test3D" component={Test3D} width={W} height={H} />
    <Composition id="RuedaShort" component={RuedaShort} durationInFrames={Math.round(D_RUE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="RuedaThumb" component={RuedaThumb} width={W} height={H} />
    <Composition id="RuedaIAShort" component={RuedaIAShort} durationInFrames={Math.round(D_RIA * FPS)} fps={FPS} width={W} height={H} />
    <Still id="RuedaIAThumb" component={RuedaIAThumb} width={W} height={H} />
    <Composition id="AvionIAShort" component={AvionIAShort} durationInFrames={Math.round(D_AVI * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AvionIAThumb" component={AvionIAThumb} width={W} height={H} />
    <Composition id="AvionEsqShort" component={AvionEsqShort} durationInFrames={Math.round(D_AVI * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="AvionMovShort" component={AvionMovShort} durationInFrames={Math.round(D_AVI * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AvionEsqThumb" component={AvionEsqThumb} width={W} height={H} />
    <Composition id="CongelaShort" component={CongelaShort} durationInFrames={Math.round(D_CON * FPS)} fps={FPS} width={W} height={H} />
    <Still id="CongelaThumb" component={CongelaThumb} width={W} height={H} />
    <Composition id="GtaHoyShort" component={GtaHoyShort} durationInFrames={Math.round(D_GH * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaHoyThumb" component={GtaHoyThumb} width={W} height={H} />
    <Composition id="GtaFloridaShort" component={GtaFloridaShort} durationInFrames={Math.round(D_GF * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaFloridaThumb" component={GtaFloridaThumb} width={W} height={H} />
    <Composition id="GtaEggsShort" component={GtaEggsShort} durationInFrames={Math.round(D_GE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaEggsThumb" component={GtaEggsThumb} width={W} height={H} />
    <Composition id="GtaLeakShort" component={GtaLeakShort} durationInFrames={Math.round(D_GL * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaLeakThumb" component={GtaLeakThumb} width={W} height={H} />
    <Composition id="GtaHoyEnShort" component={GtaHoyEnShort} durationInFrames={Math.round(D_GHE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaHoyEnThumb" component={GtaHoyEnThumb} width={W} height={H} />
    <Composition id="GtaLeakEnShort" component={GtaLeakEnShort} durationInFrames={Math.round(D_GLE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaLeakEnThumb" component={GtaLeakEnThumb} width={W} height={H} />
    <Composition id="GtaTrucosShort" component={GtaTrucosShort} durationInFrames={Math.round(D_GTR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaTrucosThumb" component={GtaTrucosThumb} width={W} height={H} />
    <Composition id="GtaTipsEnShort" component={GtaTipsEnShort} durationInFrames={Math.round(D_GTE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaTipsEnThumb" component={GtaTipsEnThumb} width={W} height={H} />
    <Composition id="GtaRealShort" component={GtaRealShort} durationInFrames={Math.round(D_GRE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaRealThumb" component={GtaRealThumb} width={W} height={H} />
    <Composition id="VenusShort" component={VenusShort} durationInFrames={Math.round(D_VEN * FPS)} fps={FPS} width={W} height={H} />
    <Still id="VenusThumb" component={VenusThumb} width={W} height={H} />
    <Composition id="GtaTrucos2Short" component={GtaTrucos2Short} durationInFrames={Math.round(D_GT2 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaTrucos2Thumb" component={GtaTrucos2Thumb} width={W} height={H} />
    <Composition id="JupiterShort" component={JupiterShort} durationInFrames={Math.round(D_JUP * FPS)} fps={FPS} width={W} height={H} />
    <Still id="JupiterThumb" component={JupiterThumb} width={W} height={H} />
    <Composition id="AntartidaShort" component={AntartidaShort} durationInFrames={Math.round(D_ANT * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AntartidaThumb" component={AntartidaThumb} width={W} height={H} />
    <Composition id="GtaSecretosShort" component={GtaSecretosShort} durationInFrames={Math.round(D_GSEC * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaSecretosThumb" component={GtaSecretosThumb} width={W} height={H} />
    <Composition id="GtaRicoShort" component={GtaRicoShort} durationInFrames={Math.round(D_GRIC * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaRicoThumb" component={GtaRicoThumb} width={W} height={H} />
    <Composition id="GtaSecretosEnShort" component={GtaSecretosEnShort} durationInFrames={Math.round(D_GSEN * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaSecretosEnThumb" component={GtaSecretosEnThumb} width={W} height={H} />
    <Composition id="GtaTrucos3Short" component={GtaTrucos3Short} durationInFrames={Math.round(D_GTR3 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaTrucos3Thumb" component={GtaTrucos3Thumb} width={W} height={H} />
    <Composition id="HuracanShort" component={HuracanShort} durationInFrames={Math.round(D_HUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="HuracanThumb" component={HuracanThumb} width={W} height={H} />
    <Composition id="EverestShort" component={EverestShort} durationInFrames={Math.round(D_EVE * FPS)} fps={FPS} width={W} height={H} />
    <Still id="EverestThumb" component={EverestThumb} width={W} height={H} />
    <Composition id="GtaTrucos4Short" component={GtaTrucos4Short} durationInFrames={Math.round(D_GTR4 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaTrucos4Thumb" component={GtaTrucos4Thumb} width={W} height={H} />
    <Composition id="GtaTrucos5Short" component={GtaTrucos5Short} durationInFrames={Math.round(D_GTR5 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaTrucos5Thumb" component={GtaTrucos5Thumb} width={W} height={H} />
    <Composition id="NegroShort" component={NegroShort} durationInFrames={Math.round(D_NEG * FPS)} fps={FPS} width={W} height={H} />
    <Still id="NegroThumb" component={NegroThumb} width={W} height={H} />
    <Composition id="ObbyShort" component={ObbyShort} durationInFrames={Math.round(D_OBBY * FPS)} fps={FPS} width={W} height={H} />
    <Still id="ObbyThumb" component={ObbyThumb} width={W} height={H} />
    <Composition id="SaharaShort" component={SaharaShort} durationInFrames={Math.round(D_SAH * FPS)} fps={FPS} width={W} height={H} />
    <Still id="SaharaThumb" component={SaharaThumb} width={W} height={H} />
    <Composition id="CumpleShort" component={CumpleShort} durationInFrames={Math.round(D_CUM * FPS)} fps={FPS} width={W} height={H} />
    <Still id="CumpleThumb" component={CumpleThumb} width={W} height={H} />
    <Composition id="MiniShort" component={MiniShort} durationInFrames={Math.round(D_MINI * FPS)} fps={FPS} width={W} height={H} />
    <Still id="MiniThumb" component={MiniThumb} width={W} height={H} />
    <Composition id="GtaSecretos2Short" component={GtaSecretos2Short} durationInFrames={Math.round(D_GS2 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaSecretos2Thumb" component={GtaSecretos2Thumb} width={W} height={H} />
    <Composition id="ObbyEnShort" component={ObbyEnShort} durationInFrames={Math.round(D_OBEN * FPS)} fps={FPS} width={W} height={H} />
    <Still id="ObbyEnThumb" component={ObbyEnThumb} width={W} height={H} />
    <Composition id="NeveraShort" component={NeveraShort} durationInFrames={Math.round(D_NEV * FPS)} fps={FPS} width={W} height={H} />
    <Still id="NeveraThumb" component={NeveraThumb} width={W} height={H} />
    <Composition id="GatitaShort" component={GatitaShort} durationInFrames={Math.round(D_GAT * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="GatitaP1" component={GatitaP1} durationInFrames={Math.round(D_GAT1 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="GatitaP2" component={GatitaP2} durationInFrames={Math.round(D_GAT2 * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GatitaThumb2" component={GatitaThumb2} width={W} height={H} />
    <Still id="GatitaThumb" component={GatitaThumb} width={W} height={H} />
    <Composition id="SaltarShort" component={SaltarShort} durationInFrames={Math.round(SALTAR_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="SaltarThumb" component={SaltarThumb} width={W} height={H} />
    <Composition id="NoviaShort" component={NoviaShort} durationInFrames={Math.round(NOVIA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="NoviaThumb" component={NoviaThumb} width={W} height={H} />
    <Composition id="GtaTrucos6Short" component={GtaTrucos6Short} durationInFrames={Math.round(GTATRUCOS6_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GtaTrucos6Thumb" component={GtaTrucos6Thumb} width={W} height={H} />
    <Composition id="RegaloShort" component={RegaloShort} durationInFrames={Math.round(REGALO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="RegaloThumb" component={RegaloThumb} width={W} height={H} />
    <Composition id="ArbolShort" component={ArbolShort} durationInFrames={Math.round(ARBOL_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="ArbolThumb" component={ArbolThumb} width={W} height={H} />
    <Composition id="Alpino4Short" component={Alpino4Short} durationInFrames={ALPINO_DUR * FPS} fps={FPS} width={W} height={H} />
    <Composition id="Alpino3Short" component={Alpino3Short} durationInFrames={ALPINO_DUR * FPS} fps={FPS} width={W} height={H} />
    <Composition id="Alpino2Short" component={Alpino2Short} durationInFrames={ALPINO_DUR * FPS} fps={FPS} width={W} height={H} />
    <Composition id="AlpinoShort" component={AlpinoShort} durationInFrames={ALPINO_DUR * FPS} fps={FPS} width={W} height={H} />
    <Composition id="HachikoShort" component={HachikoShort} durationInFrames={Math.round(HACHIKO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="HachikoThumb" component={HachikoThumb} width={W} height={H} />
    <Composition id="TogoShort" component={TogoShort} durationInFrames={Math.round(TOGO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="TogoThumb" component={TogoThumb} width={W} height={H} />
    <Composition id="Muralla2Short" component={Muralla2Short} durationInFrames={Math.round(MURALLA2_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Muralla2Thumb" component={Muralla2Thumb} width={W} height={H} />
    <Composition id="Muralla2EsShort" component={Muralla2EsShort} durationInFrames={Math.round(MURALLA2_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Muralla2EsThumb" component={Muralla2EsThumb} width={W} height={H} />
    <Composition id="NieveShort" component={NieveShort} durationInFrames={Math.round(hussDur('nieve') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="NieveThumb" component={NieveThumb} width={W} height={H} />
    <Composition id="PerroShort" component={PerroShort} durationInFrames={Math.round(hussDur('perro') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="PerroThumb" component={PerroThumb} width={W} height={H} />
    <Composition id="BiciShort" component={BiciShort} durationInFrames={Math.round(hussDur('bici') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="BiciThumb" component={BiciThumb} width={W} height={H} />
    <Composition id="GatoShort" component={GatoShort} durationInFrames={Math.round(hussDur('gato') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="GatoThumb" component={GatoThumb} width={W} height={H} />
    <Composition id="SkateShort" component={SkateShort} durationInFrames={Math.round(hussDur('skate') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="SkateThumb" component={SkateThumb} width={W} height={H} />
    <Composition id="PizzaShort" component={PizzaShort} durationInFrames={Math.round(hussDur('pizza') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="PizzaThumb" component={PizzaThumb} width={W} height={H} />
    <Composition id="SnowShort" component={SnowShort} durationInFrames={Math.round(hussDur('snow') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="SnowThumb" component={SnowThumb} width={W} height={H} />
    <Composition id="PezShort" component={PezShort} durationInFrames={Math.round(hussDur('pez') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="PezThumb" component={PezThumb} width={W} height={H} />
    <Composition id="DronShort" component={DronShort} durationInFrames={Math.round(hussDur('dron') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="DronThumb" component={DronThumb} width={W} height={H} />
    <Composition id="HoverShort" component={HoverShort} durationInFrames={Math.round(hussDur('hover') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="HoverThumb" component={HoverThumb} width={W} height={H} />
    <Composition id="DerechosShort" component={DerechosShort} durationInFrames={Math.round(hussDur('derechos') * FPS)} fps={FPS} width={W} height={H} />
    <Still id="DerechosThumb" component={DerechosThumb} width={W} height={H} />
    <Composition id="AmigoShort" component={AmigoShort} durationInFrames={Math.round(AMIGO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AmigoThumb" component={AmigoThumb} width={W} height={H} />
    <Composition id="TornadoShort" component={TornadoShort} durationInFrames={Math.round(TORNADO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="TornadoThumb" component={TornadoThumb} width={W} height={H} />
    <Composition id="RayoShort" component={RayoShort} durationInFrames={Math.round(RAYO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="RayoThumb" component={RayoThumb} width={W} height={H} />
    <Composition id="AvalanchaShort" component={AvalanchaShort} durationInFrames={Math.round(AVA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AvalanchaThumb" component={AvalanchaThumb} width={W} height={H} />
    <Composition id="ArenasShort" component={ArenasShort} durationInFrames={Math.round(ARE_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="ArenasThumb" component={ArenasThumb} width={W} height={H} />
    <Composition id="TsunamiShort" component={TsunamiShort} durationInFrames={Math.round(TSU_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="TsunamiThumb" component={TsunamiThumb} width={W} height={H} />
    <Composition id="IncendioShort" component={IncendioShort} durationInFrames={Math.round(INC_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="IncendioThumb" component={IncendioThumb} width={W} height={H} />
    <Composition id="TerremotoShort" component={TerremotoShort} durationInFrames={Math.round(TER_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="TerremotoThumb" component={TerremotoThumb} width={W} height={H} />
    <Composition id="MeteoritoShort" component={MeteoritoShort} durationInFrames={Math.round(MET_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="MeteoritoThumb" component={MeteoritoThumb} width={W} height={H} />
    <Composition id="LagoShort" component={LagoShort} durationInFrames={Math.round(LAGO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="LagoThumb" component={LagoThumb} width={W} height={H} />
    <Composition id="OscuridadShort" component={OscuridadShort} durationInFrames={Math.round(OSC_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="OscuridadThumb" component={OscuridadThumb} width={W} height={H} />
    <Composition id="SelvaShort" component={SelvaShort} durationInFrames={Math.round(SELVA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="SelvaThumb" component={SelvaThumb} width={W} height={H} />
    <Composition id="DerivaShort" component={DerivaShort} durationInFrames={Math.round(DERIVA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="DerivaThumb" component={DerivaThumb} width={W} height={H} />
    <Composition id="MinaShort" component={MinaShort} durationInFrames={Math.round(MINA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="MinaThumb" component={MinaThumb} width={W} height={H} />
    <Composition id="IslaShort" component={IslaShort} durationInFrames={Math.round(ISLA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="IslaThumb" component={IslaThumb} width={W} height={H} />
    <Composition id="HundidoShort" component={HundidoShort} durationInFrames={Math.round(HUNDIDO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="HundidoThumb" component={HundidoThumb} width={W} height={H} />
    <Composition id="AscensorShort" component={AscensorShort} durationInFrames={Math.round(ASCENSOR_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="AscensorThumb" component={AscensorThumb} width={W} height={H} />
    <Composition id="NeutronesShort" component={NeutronesShort} durationInFrames={Math.round(NEUTRONES_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="NeutronesThumb" component={NeutronesThumb} width={W} height={H} />
    <Composition id="DentroSolShort" component={DentroSolShort} durationInFrames={Math.round(DENTROSOL_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="DentroSolThumb" component={DentroSolThumb} width={W} height={H} />
    <Composition id="MurallaShort" component={MurallaShort} durationInFrames={Math.round(MURALLA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="MurallaEsShort" component={MurallaEsShort} durationInFrames={Math.round(MURALLA_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="MurallaEsThumb" component={MurallaEsThumb} width={W} height={H} />
    <Still id="MurallaThumb" component={MurallaThumb} width={W} height={H} />
    <Composition id="PuebloShort" component={PuebloShort} durationInFrames={Math.round(PUEBLO_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="PuebloThumb" component={PuebloThumb} width={W} height={H} />
    <Composition id="PuebloEnShort" component={PuebloEnShort} durationInFrames={Math.round(PUEBLOEN_DUR * FPS)} fps={FPS} width={W} height={H} />
    <Still id="PuebloEnThumb" component={PuebloEnThumb} width={W} height={H} />
    <Still id="CharacterTest" component={CharacterTest} width={W} height={H} />
    <Still id="CinematicTest" component={CinematicTest} width={1920} height={1080} />
  </>
);
