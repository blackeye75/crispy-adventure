import { Composition, Folder } from "remotion";
import { LaunchVideo } from "./LaunchVideo";
import { Canvas } from "./scenes/Canvas";
import { Cover } from "./scenes/Cover";
import { Cta } from "./scenes/Cta";
import { Habit } from "./scenes/Habit";
import { Hook } from "./scenes/Hook";
import { Lesson } from "./scenes/Lesson";
import { Logo } from "./scenes/Logo";
import { Numbers } from "./scenes/Numbers";
import { Play } from "./scenes/Play";
import { PromoCover } from "./promo/PromoCover";
import { PROMO_FRAMES, PromoVideo } from "./promo/PromoVideo";
import { BLUES_SEGMENTS, BluesReel } from "./reels/BluesReel";
import { LEARN_SEGMENTS, LearnReel } from "./reels/LearnReel";
import { LESSON_SEGMENTS, LessonReel } from "./reels/LessonReel";
import { PosterJourney, PosterLesson, PosterUsp } from "./reels/Posters";
import { reelFrames } from "./reels/Reel";
import { BEGINNER_FRAMES, BeginnerReel } from "./beginner/BeginnerReel";
import { FOUR_CHORDS_FRAMES, FourChordsReel } from "./vertical/four-chords/FourChordsReel";
import { MAJOR_MINOR_FRAMES, MajorMinorReel } from "./vertical/major-minor/MajorMinorReel";
import { HARMONY_FRAMES, HarmonyCover, HarmonyReel } from "./vertical/harmony/HarmonyReel";
import { HarmonyPlateCover, HarmonyPlateReel } from "./vertical/harmony/HarmonyPlate";
import { HOME_CHORD_FRAMES, HomeChordReel } from "./vertical/home-chord/HomeChordReel";
import { BITTERSWEET_FRAMES, BittersweetReel } from "./vertical/bittersweet/BittersweetReel";
import { POWER_CHORD_FRAMES, PowerChordReel } from "./vertical/power-chord/PowerChordReel";
import { BARRE_FRAMES, BarreReel } from "./vertical/barre/BarreReel";
import { PENTATONIC_FRAMES, PentatonicReel } from "./vertical/pentatonic/PentatonicReel";
import { SUS_FRAMES, SusReel } from "./vertical/sus/SusReel";
import { CHORD_QUIZ_FRAMES, ChordQuizReel } from "./vertical/chord-quiz/ChordQuizReel";
import { FRETS_FRAMES, FretsCover, FretsReel } from "./vertical/frets/FretsReel";
import { EAR_TEST_FRAMES, EarTestReel } from "./vertical/ear-test/EarTestReel";
import { MAJOR_SCALE_FRAMES, MajorScaleCover, MajorScaleReel, MINOR_SCALE_FRAMES, MinorScaleCover, MinorScaleReel } from "./vertical/scale-lesson/ScaleLessonReel";
import { BIRTHDAY_FRAMES, BirthdayCover, BirthdayReel } from "./vertical/birthday/BirthdayReel";
import { BLACK_KEYS_FRAMES, BlackKeysCover, BlackKeysReel } from "./vertical/black-keys/BlackKeysReel";
import { MINOR_SHAPE_FRAMES, MinorShapeCover, MinorShapeReel } from "./vertical/minor-shape/MinorShapeReel";
import { JAZZ_FRAMES, JazzCover, JazzReel } from "./vertical/jazz/JazzReel";
import { FIND_C_FRAMES, FindCCover, FindCReel } from "./vertical/find-c/FindCReel";
import { VICTORY_FRAMES, VictoryCover, VictoryReel } from "./vertical/victory/VictoryReel";
import { SPANISH_FRAMES, SpanishCover, SpanishReel } from "./vertical/spanish/SpanishReel";
import { SPY_FRAMES, SpyCover, SpyReel } from "./vertical/spy/SpyReel";
import { SAD_TWINKLE_FRAMES, SadTwinkleCover, SadTwinkleReel } from "./vertical/sad-twinkle/SadTwinkleReel";
import { FOUR_REORDER_FRAMES, FourReorderCover, FourReorderReel } from "./vertical/four-reorder/FourReorderReel";
import { BOOGIE_FRAMES, BoogieCover, BoogieReel } from "./vertical/boogie/BoogieReel";
import { HORROR_FRAMES, HorrorCover, HorrorReel } from "./vertical/horror/HorrorReel";
import { COUNT_CHORD_FRAMES, CountChordCover, CountChordReel } from "./vertical/count-chord/CountChordReel";
import { NAME_MELODY_FRAMES, NameMelodyCover, NameMelodyReel } from "./vertical/name-melody/NameMelodyReel";
import { HIGHER_LOWER_FRAMES, HigherLowerCover, HigherLowerReel } from "./vertical/higher-lower/HigherLowerReel";
import { THREE_CHORDS_FRAMES, ThreeChordsCover, ThreeChordsReel } from "./vertical/three-chords/ThreeChordsReel";
import { SARGAM_FRAMES, SargamCover, SargamReel } from "./vertical/sargam/SargamReel";
import { SARGAM2_FRAMES, Sargam2Cover, Sargam2Reel } from "./vertical/sargam2/Sargam2Reel";
import { FEELINGS_FRAMES, FeelingsCover, FeelingsReel } from "./vertical/feelings/FeelingsReel";
import { ARPEGGIO_FRAMES, ArpeggioCover, ArpeggioReel } from "./vertical/arpeggio/ArpeggioReel";
import { DUET_FRAMES, DuetCover, DuetReel } from "./vertical/duet/DuetReel";
import { THREES_FRAMES, ThreesCover, ThreesReel } from "./vertical/threes/ThreesReel";
import { THREES41_FRAMES, Threes41Cover, Threes41Reel } from "./vertical/threes41/Threes41Reel";
import { WALKUP_FRAMES, WalkupCover, WalkupReel } from "./vertical/walkup/WalkupReel";
import { SLIDEIN_FRAMES, SlideinCover, SlideinReel } from "./vertical/slidein/SlideinReel";
import { MOODS2_FRAMES, Moods2Cover, Moods2Reel } from "./vertical/moods2/Moods2Reel";
import { MOVIE2_FRAMES, Movie2Cover, Movie2Reel } from "./vertical/movie2/Movie2Reel";
import { SAD_BIRTHDAY_FRAMES, SadBirthdayCover, SadBirthdayReel } from "./vertical/sad-birthday/SadBirthdayReel";
import { NECK1_FRAMES, Neck1Cover, Neck1Reel } from "./vertical/neck1/Neck1Reel";
import { NECK2_FRAMES, Neck2Cover, Neck2Reel } from "./vertical/neck2/Neck2Reel";
import { NECK3_FRAMES, Neck3Cover, Neck3Reel } from "./vertical/neck3/Neck3Reel";
import { NECK4_FRAMES, Neck4Cover, Neck4Reel } from "./vertical/neck4/Neck4Reel";
import { NECK5_FRAMES, Neck5Cover, Neck5Reel } from "./vertical/neck5/Neck5Reel";
import { EAR1_FRAMES, Ear1Cover, Ear1Film } from "./vertical/ear1/Ear1Film";
import { CANON_FRAMES, CanonCover, CanonFilm } from "./vertical/canon/CanonFilm";
import { NECK6_FRAMES, Neck6Cover, Neck6Reel } from "./vertical/neck6/Neck6Reel";
import { STRINGS1_FRAMES, Strings1Cover, Strings1Film } from "./vertical/strings1/Strings1Film";
import { CAPO1_FRAMES, Capo1Cover, Capo1Film } from "./vertical/capo1/Capo1Film";
import { MELT1_FRAMES, Melt1Cover, Melt1Film } from "./vertical/melt1/Melt1Film";
import { XMAS1_FRAMES, Xmas1Cover, Xmas1Film } from "./vertical/xmas1/Xmas1Film";
import { BELL1_FRAMES, Bell1Cover, Bell1Film } from "./vertical/bell1/Bell1Film";
import { JINGLE1_FRAMES, Jingle1Cover, Jingle1Film } from "./vertical/jingle1/Jingle1Film";
import { EVE1_FRAMES, Eve1Cover, Eve1Film } from "./vertical/eve1/Eve1Film";
import { SANTA1_FRAMES, Santa1Cover, Santa1Film } from "./vertical/santa1/Santa1Film";
import { STAIRS1_FRAMES, Stairs1Cover, Stairs1Film } from "./vertical/stairs1/Stairs1Film";
import { FILM1_FRAMES, Film1Cover, Film1Film } from "./vertical/film1/Film1Film";
import { NEWYEAR1_FRAMES, NewYear1Cover, NewYear1Film } from "./vertical/newyear1/NewYear1Film";
import { PIECES1_FRAMES, Pieces1Cover, Pieces1Film } from "./vertical/pieces1/Pieces1Film";
import { PEDAL1_FRAMES, Pedal1Cover, Pedal1Film } from "./vertical/pedal1/Pedal1Film";
import { Feelings2Film } from "./vertical/feelings2/Feelings2Film";
import { SadBirthdayFilm } from "./vertical/sad-birthday/SadBirthdayFilm";
import { FEELINGS2_FRAMES, Feelings2Cover, Feelings2Reel } from "./vertical/feelings2/Feelings2Reel";
import { SYNC1_FRAMES, Sync1Cover, Sync1Reel } from "./vertical/sync1/Sync1Reel";
import { SYNC2_FRAMES, Sync2Cover, Sync2Reel } from "./vertical/sync2/Sync2Reel";
import { PROMO2_FRAMES, Promo2Cover, PromoReel as Promo2Reel } from "./vertical/promo2/PromoReel";
import { CoverBarre, CoverBittersweet, CoverChordQuiz, CoverEarTest, CoverPentatonic, CoverSus, CoverFourChords, CoverHomeChord, CoverMajorMinor, CoverPowerChord, CoverTwelve } from "./vertical/Covers";
import { FPS } from "./theme";

const size = { width: 1920, height: 1080, fps: FPS };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="LaunchVideo" component={LaunchVideo} durationInFrames={1800} {...size} />
    {/* The same scenes in 9:16 for Reels and Shorts; each scene has its own tall layout. */}
    <Composition id="LaunchVideoVertical" component={LaunchVideo} durationInFrames={1800} width={1080} height={1920} fps={FPS} />
    {/* The longer promo: about 84 seconds, with its own soundtrack. */}
    <Composition id="PromoVideo" component={PromoVideo} durationInFrames={PROMO_FRAMES} {...size} />
    <Composition id="PromoVideoVertical" component={PromoVideo} durationInFrames={PROMO_FRAMES} width={1080} height={1920} fps={FPS} />
    {/* Narrated reels. Their length follows the voice-over: see src/reels/voice.json and scripts/make-voice.mjs. */}
    <Composition id="ReelLearn" component={LearnReel} durationInFrames={reelFrames("learn", LEARN_SEGMENTS)} {...size} />
    <Composition id="ReelLesson" component={LessonReel} durationInFrames={reelFrames("lesson", LESSON_SEGMENTS)} {...size} />
    <Composition id="ReelBlues" component={BluesReel} durationInFrames={reelFrames("blues", BLUES_SEGMENTS)} {...size} />
    {/* A beginner lesson taught in full, 9:16 for Reels, narrated with Kokoro: see scripts/make-beginner-voice.py. */}
    <Composition id="ReelBeginner" component={BeginnerReel} durationInFrames={BEGINNER_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelHarmony" component={HarmonyReel} durationInFrames={HARMONY_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelHarmonyPlate" component={HarmonyPlateReel} durationInFrames={HARMONY_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelHomeChord" component={HomeChordReel} durationInFrames={HOME_CHORD_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelBittersweet" component={BittersweetReel} durationInFrames={BITTERSWEET_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelPowerChord" component={PowerChordReel} durationInFrames={POWER_CHORD_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelBarre" component={BarreReel} durationInFrames={BARRE_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelPentatonic" component={PentatonicReel} durationInFrames={PENTATONIC_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSus" component={SusReel} durationInFrames={SUS_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelChordQuiz" component={ChordQuizReel} durationInFrames={CHORD_QUIZ_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelFrets" component={FretsReel} durationInFrames={FRETS_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelEarTest" component={EarTestReel} durationInFrames={EAR_TEST_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelPromo2" component={Promo2Reel} durationInFrames={PROMO2_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelMajorScale" component={MajorScaleReel} durationInFrames={MAJOR_SCALE_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelMinorScale" component={MinorScaleReel} durationInFrames={MINOR_SCALE_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelBirthday" component={BirthdayReel} durationInFrames={BIRTHDAY_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelBlackKeys" component={BlackKeysReel} durationInFrames={BLACK_KEYS_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelMinorShape" component={MinorShapeReel} durationInFrames={MINOR_SHAPE_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelJazz" component={JazzReel} durationInFrames={JAZZ_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelFindC" component={FindCReel} durationInFrames={FIND_C_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelVictory" component={VictoryReel} durationInFrames={VICTORY_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSpanish" component={SpanishReel} durationInFrames={SPANISH_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSpy" component={SpyReel} durationInFrames={SPY_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSadTwinkle" component={SadTwinkleReel} durationInFrames={SAD_TWINKLE_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelFourReorder" component={FourReorderReel} durationInFrames={FOUR_REORDER_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelBoogie" component={BoogieReel} durationInFrames={BOOGIE_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelHorror" component={HorrorReel} durationInFrames={HORROR_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelCountChord" component={CountChordReel} durationInFrames={COUNT_CHORD_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelNameMelody" component={NameMelodyReel} durationInFrames={NAME_MELODY_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelHigherLower" component={HigherLowerReel} durationInFrames={HIGHER_LOWER_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelThreeChords" component={ThreeChordsReel} durationInFrames={THREE_CHORDS_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSargam" component={SargamReel} durationInFrames={SARGAM_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSargam2" component={Sargam2Reel} durationInFrames={SARGAM2_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelFeelings" component={FeelingsReel} durationInFrames={FEELINGS_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelArpeggio" component={ArpeggioReel} durationInFrames={ARPEGGIO_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelDuet" component={DuetReel} durationInFrames={DUET_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelThrees" component={ThreesReel} durationInFrames={THREES_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelThrees41" component={Threes41Reel} durationInFrames={THREES41_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelWalkup" component={WalkupReel} durationInFrames={WALKUP_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSlidein" component={SlideinReel} durationInFrames={SLIDEIN_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelMoods2" component={Moods2Reel} durationInFrames={MOODS2_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelMovie2" component={Movie2Reel} durationInFrames={MOVIE2_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSadBirthday" component={SadBirthdayReel} durationInFrames={SAD_BIRTHDAY_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelNeck1" component={Neck1Reel} durationInFrames={NECK1_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelNeck2" component={Neck2Reel} durationInFrames={NECK2_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelNeck3" component={Neck3Reel} durationInFrames={NECK3_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelNeck4" component={Neck4Reel} durationInFrames={NECK4_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelNeck5" component={Neck5Reel} durationInFrames={NECK5_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelEar1" component={Ear1Film} durationInFrames={EAR1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelCanon" component={CanonFilm} durationInFrames={CANON_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelNeck6" component={Neck6Reel} durationInFrames={NECK6_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelStrings1" component={Strings1Film} durationInFrames={STRINGS1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelCapo1" component={Capo1Film} durationInFrames={CAPO1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelMelt1" component={Melt1Film} durationInFrames={MELT1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelXmas1" component={Xmas1Film} durationInFrames={XMAS1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelBell1" component={Bell1Film} durationInFrames={BELL1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelJingle1" component={Jingle1Film} durationInFrames={JINGLE1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelEve1" component={Eve1Film} durationInFrames={EVE1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelSanta1" component={Santa1Film} durationInFrames={SANTA1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelStairs1" component={Stairs1Film} durationInFrames={STAIRS1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelFilm1" component={Film1Film} durationInFrames={FILM1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelNewYear1" component={NewYear1Film} durationInFrames={NEWYEAR1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelPieces1" component={Pieces1Film} durationInFrames={PIECES1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelPedal1" component={Pedal1Film} durationInFrames={PEDAL1_FRAMES} width={1080} height={1920} fps={60} />
    <Composition id="ReelFeelings2Film" component={Feelings2Film} durationInFrames={FEELINGS2_FRAMES * 2} width={1080} height={1920} fps={60} />
    <Composition id="ReelSadBirthdayFilm" component={SadBirthdayFilm} durationInFrames={SAD_BIRTHDAY_FRAMES * 2} width={1080} height={1920} fps={60} />
    <Composition id="ReelFeelings2" component={Feelings2Reel} durationInFrames={FEELINGS2_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSync1" component={Sync1Reel} durationInFrames={SYNC1_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelSync2" component={Sync2Reel} durationInFrames={SYNC2_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelMajorMinor" component={MajorMinorReel} durationInFrames={MAJOR_MINOR_FRAMES} width={1080} height={1920} fps={FPS} />
    <Composition id="ReelFourChords" component={FourChordsReel} durationInFrames={FOUR_CHORDS_FRAMES} width={1080} height={1920} fps={FPS} />
    {/* Covers for the 9:16 lesson reels. */}
    <Composition id="CoverTwelve" component={CoverTwelve} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverMajorMinor" component={CoverMajorMinor} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverEarTest" component={CoverEarTest} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverHarmony" component={HarmonyCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverHarmonyPlate" component={HarmonyPlateCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverHomeChord" component={CoverHomeChord} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverBittersweet" component={CoverBittersweet} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverPowerChord" component={CoverPowerChord} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverBarre" component={CoverBarre} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverPentatonic" component={CoverPentatonic} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSus" component={CoverSus} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverChordQuiz" component={CoverChordQuiz} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFrets" component={FretsCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverPromo2" component={Promo2Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverMajorScale" component={MajorScaleCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverMinorScale" component={MinorScaleCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverBirthday" component={BirthdayCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverBlackKeys" component={BlackKeysCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverMinorShape" component={MinorShapeCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverJazz" component={JazzCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFindC" component={FindCCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverVictory" component={VictoryCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSpanish" component={SpanishCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSpy" component={SpyCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSadTwinkle" component={SadTwinkleCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFourReorder" component={FourReorderCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverBoogie" component={BoogieCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverHorror" component={HorrorCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverCountChord" component={CountChordCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNameMelody" component={NameMelodyCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverHigherLower" component={HigherLowerCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverThreeChords" component={ThreeChordsCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSargam" component={SargamCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSargam2" component={Sargam2Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFeelings" component={FeelingsCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverArpeggio" component={ArpeggioCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverDuet" component={DuetCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverThrees" component={ThreesCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverThrees41" component={Threes41Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverWalkup" component={WalkupCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSlidein" component={SlideinCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverMoods2" component={Moods2Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverMovie2" component={Movie2Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSadBirthday" component={SadBirthdayCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNeck1" component={Neck1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNeck2" component={Neck2Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNeck3" component={Neck3Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNeck4" component={Neck4Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNeck5" component={Neck5Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverEar1" component={Ear1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverCanon" component={CanonCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNeck6" component={Neck6Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverStrings1" component={Strings1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverCapo1" component={Capo1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverMelt1" component={Melt1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverXmas1" component={Xmas1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverBell1" component={Bell1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverJingle1" component={Jingle1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverEve1" component={Eve1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSanta1" component={Santa1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverStairs1" component={Stairs1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFilm1" component={Film1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverNewYear1" component={NewYear1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverPieces1" component={Pieces1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverPedal1" component={Pedal1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFeelings2" component={Feelings2Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSync1" component={Sync1Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverSync2" component={Sync2Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFourChords" component={CoverFourChords} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    {/* Story posters: stills, 1080 × 1920. */}
    <Composition id="PosterUsp" component={PosterUsp} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="PosterLesson" component={PosterLesson} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="PosterJourney" component={PosterJourney} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    {/* Still images for the launch post: render with `npx remotion still`. */}
    <Composition id="CoverReel" component={Cover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="CoverFeed" component={Cover} durationInFrames={1} width={1080} height={1350} fps={FPS} />
    <Composition id="PromoCoverReel" component={PromoCover} durationInFrames={1} width={1080} height={1920} fps={FPS} />
    <Composition id="PromoCoverFeed" component={PromoCover} durationInFrames={1} width={1080} height={1350} fps={FPS} />
    <Folder name="Scenes">
      <Composition id="Hook" component={Hook} durationInFrames={144} {...size} />
      <Composition id="Logo" component={Logo} durationInFrames={144} {...size} />
      <Composition id="Canvas" component={Canvas} durationInFrames={288} {...size} />
      <Composition id="Lesson" component={Lesson} durationInFrames={360} {...size} />
      <Composition id="Play" component={Play} durationInFrames={288} {...size} />
      <Composition id="Numbers" component={Numbers} durationInFrames={216} {...size} />
      <Composition id="Habit" component={Habit} durationInFrames={216} {...size} />
      <Composition id="Cta" component={Cta} durationInFrames={144} {...size} />
    </Folder>
  </>
);
