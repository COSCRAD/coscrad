import { ResourceType } from '@coscrad/api-interfaces';
import { CommandHandlerService, CommandModule } from '@coscrad/commands';
import { bootstrapDynamicTypes } from '@coscrad/data-types';
import { ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import { JwtStrategy } from '../../../authorization/jwt.strategy';
import { MockJwtAdminAuthGuard } from '../../../authorization/mock-jwt-admin-auth-guard';
import { MockJwtAuthGuard } from '../../../authorization/mock-jwt-auth-guard';
import { MockJwtStrategy } from '../../../authorization/mock-jwt.strategy';
import { OptionalJwtAuthGuard } from '../../../authorization/optional-jwt-auth-guard';
import { ConsoleCoscradCliLogger } from '../../../coscrad-cli/logging';
import { CoscradEventFactory, CoscradEventUnion, EventModule } from '../../../domain/common';
import { EVENT_PUBLISHER_TOKEN } from '../../../domain/common/events/interfaces';
import { SyncInMemoryEventPublisher } from '../../../domain/common/events/sync-in-memory-event-publisher';
import { ID_MANAGER_TOKEN, IIdManager } from '../../../domain/interfaces/id-manager.interface';
import { AudioItemController } from '../../../domain/models/audio-visual/application/audio-item.controller';
import { VideoController } from '../../../domain/models/audio-visual/application/video.controller';
import {
    AddLineItemToTranscript,
    AddLineItemtoTranscriptCommandHandler,
    AudioItemNameTranslatedEventHandler,
    CreateAudioItem,
    CreateAudioItemCommandHandler,
    CreateTranscript,
    CreateTranscriptCommandHandler,
    TranslateAudioItemName,
    TranslateAudioItemNameCommandHandler,
    TranslateLineItem,
    TranslateLineItemCommandHandler,
} from '../../../domain/models/audio-visual/audio-item/commands';
import { AudioItemCreated } from '../../../domain/models/audio-visual/audio-item/commands/create-audio-item/audio-item-created.event';
import { AudioItemCreatedEventHandler } from '../../../domain/models/audio-visual/audio-item/commands/create-audio-item/audio-item-created.event-handler';
import { AudioItemNameTranslated } from '../../../domain/models/audio-visual/audio-item/commands/translate-audio-item-name/audio-item-name-translated-event';
import { AudioItem } from '../../../domain/models/audio-visual/audio-item/entities/audio-item.entity';
import {
    AUDIO_QUERY_REPOSITORY_TOKEN,
    IAudioItemQueryRepository,
} from '../../../domain/models/audio-visual/audio-item/queries/audio-item-query-repository.interface';
import { ArangoAudioItemQueryRepository } from '../../../domain/models/audio-visual/audio-item/repositories/arango-audio-item-query-repository';
import {
    ImportLineItemsToTranscript,
    ImportLineItemsToTranscriptCommandHandler,
    ImportTranslationsForTranscript,
    ImportTranslationsForTranscriptCommandHandler,
    LineItemTranslated,
    TranslationsImportedForTranscript,
} from '../../../domain/models/audio-visual/shared/commands/transcripts';
import { LineItemAddedToTranscript } from '../../../domain/models/audio-visual/shared/commands/transcripts/add-line-item-to-transcript/line-item-added-to-transcript.event';
import {
    AddParticipantToTranscript,
    AddParticipantToTranscriptCommandHandler,
} from '../../../domain/models/audio-visual/shared/commands/transcripts/add-participant-to-transcript';
import { ParticipantAddedToTranscript } from '../../../domain/models/audio-visual/shared/commands/transcripts/add-participant-to-transcript/participant-added-to-transcript.event';
import { TranscriptCreated } from '../../../domain/models/audio-visual/shared/commands/transcripts/create-transcript/transcript-created.event';
import { LineItemsImportedToTranscript } from '../../../domain/models/audio-visual/shared/commands/transcripts/import-line-items-to-transcript/line-items-imported-to-transcript.event';
import {
    CreateVideo,
    CreateVideoCommandHandler,
    TranslateVideoName,
    TranslateVideoNameCommandHandler,
    VideoCreated,
    VideoNameTranslated,
} from '../../../domain/models/audio-visual/video';
import { Video } from '../../../domain/models/audio-visual/video/entities/video.entity';
import { VIDEO_QUERY_REPOSITORY_TOKEN } from '../../../domain/models/audio-visual/video/queries';
import { ArangoVideoQueryRepository } from '../../../domain/models/audio-visual/video/repositories/arango-video-query-repository';
import { CreateBookBibliographicCitation } from '../../../domain/models/bibliographic-citation/book-bibliographic-citation/commands/create-book-bibliographic-citation/create-book-bibliographic-citation.command';
import { CreateBookBibliographicCitationCommandHandler } from '../../../domain/models/bibliographic-citation/book-bibliographic-citation/commands/create-book-bibliographic-citation/create-book-bibliographic-citation.command-handler';
import BookBibliographicCitationData from '../../../domain/models/bibliographic-citation/book-bibliographic-citation/entities/book-bibliographic-citation-data.entity';
import { RegisterDigitalRepresentationOfBibliographicCitation } from '../../../domain/models/bibliographic-citation/common/commands/register-digital-representation-of-bibiliographic-citation';
import { RegisterDigitalRepresentationOfBibliographicCitationCommandHandler } from '../../../domain/models/bibliographic-citation/common/commands/register-digital-representation-of-bibiliographic-citation/register-digital-representation-of-bibliographic-citation.command-handler';
import { CreateCourtCaseBibliographicCitation } from '../../../domain/models/bibliographic-citation/court-case-bibliographic-citation/commands/create-court-case-bibliographic-citation/create-court-case-bibliographic-citation.command';
import { CreateCourtCaseBibliographicCitationCommandHandler } from '../../../domain/models/bibliographic-citation/court-case-bibliographic-citation/commands/create-court-case-bibliographic-citation/create-court-case-bibliographic-citation.command-handler';
import { CourtCaseBibliographicCitationData } from '../../../domain/models/bibliographic-citation/court-case-bibliographic-citation/entities/court-case-bibliographic-citation-data.entity';
import { CreateJournalArticleBibliographicCitation } from '../../../domain/models/bibliographic-citation/journal-article-bibliographic-citation/commands/create-journal-article-bibliographic-citation.command';
import { CreateJournalArticleBibliographicCitationCommandHandler } from '../../../domain/models/bibliographic-citation/journal-article-bibliographic-citation/commands/create-journal-article-bibliographic-citation.command-handler';
import JournalArticleBibliographicCitationData from '../../../domain/models/bibliographic-citation/journal-article-bibliographic-citation/entities/journal-article-bibliographic-citation-data.entity';
import { BibliographicCitationDataUnion } from '../../../domain/models/bibliographic-citation/shared';
import {
    AddAudioForNote,
    AddAudioForNoteCommandHandler,
    AudioAddedForNote,
    CreateNoteAboutResource,
    CreateNoteAboutResourceCommandHandler,
    NoteTranslated,
    TranslateNote,
    TranslateNoteCommandHandler,
} from '../../../domain/models/context/commands';
import {
    ConnectResourcesWithNote,
    ConnectResourcesWithNoteCommandHandler,
} from '../../../domain/models/context/commands/connect-resources-with-note';
import { ResourcesConnectedWithNote } from '../../../domain/models/context/commands/connect-resources-with-note/resources-connected-with-note.event';
import { NoteAboutResourceCreated } from '../../../domain/models/context/commands/create-note-about-resource/note-about-resource-created.event';
import { EdgeConnectionContextUnion } from '../../../domain/models/context/edge-connection-context-union';
import {
    EdgeConnection,
    EdgeConnectionMember,
} from '../../../domain/models/context/edge-connection.entity';
import { FreeMultilineContext } from '../../../domain/models/context/free-multiline-context/free-multiline-context.entity';
import { GeneralContext } from '../../../domain/models/context/general-context/general-context.entity';
import { PageRangeContext } from '../../../domain/models/context/page-range-context/page-range.context.entity';
import { PointContext } from '../../../domain/models/context/point-context/point-context.entity';
import { ArangoNoteQueryRepository } from '../../../domain/models/context/repositories/arango-note-query-repository';
import { NOTE_QUERY_REPOSITORY_PROVIDER_TOKEN } from '../../../domain/models/context/repositories/note-query-repository.interface';
import { TextFieldContext } from '../../../domain/models/context/text-field-context/text-field-context.entity';
import { TimeRangeContext } from '../../../domain/models/context/time-range-context/time-range-context.entity';
import {
    AddAudioForDigitalTextPage,
    AddAudioForDigitalTextPageCommandHandler,
    AddAudioForDigitalTextTitle,
    AddAudioForDigitalTextTitleCommandHandler,
    AddCoverPhotographForDigitalText,
    AddCoverPhotographForDigitalTextCommandHandler,
    AddPageToDigitalTextCommandHandler,
    AudioAddedForDigitalTextPage,
    AudioAddedForDigitalTextTitle,
    CoverPhotographAddedForDigitalText,
    CreateDigitalText,
    CreateDigitalTextCommandHandler,
    DigitalTextCreated,
    DigitalTextPageContentTranslated,
    DigitalTextTitleTranslated,
    ImportPagesToDigitalTextCommandHandler,
    PageAddedToDigitalText,
    PagesImportedToDigitalText,
    TranslateDigitalTextPageContent,
    TranslateDigitalTextPageContentCommandHandler,
    TranslateDigitalTextTitleCommandHandler,
} from '../../../domain/models/digital-text/commands';
import {
    AddContentToDigitalTextPage,
    AddContentToDigitalTextPageCommandHandler,
    ContentAddedToDigitalTextPage,
} from '../../../domain/models/digital-text/commands/add-content-to-digital-text-page';
import { AddPageToDigitalText } from '../../../domain/models/digital-text/commands/add-page-to-digital-text/add-page-to-digital-text.command';
import {
    AddPhotographToDigitalTextPage,
    AddPhotographToDigitalTextPageCommandHandler,
    PhotographAddedToDigitalTextPage,
} from '../../../domain/models/digital-text/commands/add-photograph-to-digital-text-page';
import { DigitalText } from '../../../domain/models/digital-text/entities/digital-text.entity';
import { ArangoDigitalTextQueryRepository } from '../../../domain/models/digital-text/queries/arango-digital-text-query-repository';
import { DIGITAL_TEXT_QUERY_REPOSITORY_PROVIDER_TOKEN } from '../../../domain/models/digital-text/queries/digital-text-query-repository.interface';
import { GeospatialMap } from '../../../domain/models/geospatial-map/geospatial-map.entity';
import { CreateMediaItem } from '../../../domain/models/media-item/commands/create-media-item/create-media-item.command';
import { CreateMediaItemCommandHandler } from '../../../domain/models/media-item/commands/create-media-item/create-media-item.command-handler';
import { MEDIA_MANGAER_INJECTION_TOKEN } from '../../../domain/models/media-item/media-manager.interface';
import { FsMediaProber, MEDIA_PROBER_TOKEN } from '../../../domain/models/media-item/media-prober';
import { NodeMediaManagementService } from '../../../domain/models/media-item/node-media-management.service';
import {
    MediaItemController,
    MediaItemQueryService,
} from '../../../domain/models/media-item/queries';
import {
    CreatePhotograph,
    CreatePhotographCommandHandler,
    PhotographCreated,
} from '../../../domain/models/photograph';
import { PhotographCreatedEventHandler } from '../../../domain/models/photograph/commands/create-photograph/photograph-created.event-handler';
import {
    IPhotographQueryRepository,
    PHOTOGRAPH_QUERY_REPOSITORY_TOKEN,
} from '../../../domain/models/photograph/queries';
import { PhotographQueryService } from '../../../domain/models/photograph/queries/photograph-query.service';
import { ArangoPhotographQueryRepository } from '../../../domain/models/photograph/repositories';
import { Playlist } from '../../../domain/models/playlist';
import {
    AddAudioItemToPlaylistCommandHandler,
    CreatePlayListCommandHandler,
    ImportAudioItemsToPlaylist,
    ImportAudioItemsToPlaylistCommandHandler,
    TranslatePlaylistNameCommandHandler,
} from '../../../domain/models/playlist/commands';
import { AudioItemAddedToPlaylist } from '../../../domain/models/playlist/commands/add-audio-item-to-playlist/audio-item-added-to-playlist.event';
import { AudioItemsImportedToPlaylist } from '../../../domain/models/playlist/commands/import-audio-items-to-playlist/audio-items-imported-to-playlist.event';
import { PlaylistCreated } from '../../../domain/models/playlist/commands/playlist-created.event';
import { PlaylistNameTranslated } from '../../../domain/models/playlist/commands/translate-playlist-name/playlist-name-translated.event';
import { ArangoPlaylistQueryRepository } from '../../../domain/models/playlist/queries/arango-playlist-query-repository';
import { PLAYLIST_QUERY_REPOSITORY_TOKEN } from '../../../domain/models/playlist/queries/playlist-query-repository.interface';
import {
    GrantResourceReadAccessToUser,
    GrantResourceReadAccessToUserCommandHandler,
    PublishResource,
    PublishResourceCommandHandler,
    ResourceReadAccessGrantedToUser,
    ResourceUnpublished,
    UnpublishResource,
    UnpublishResourceCommandHandler,
} from '../../../domain/models/shared/common-commands';
import { ResourceReadAccessGrantedToUserEventHandler } from '../../../domain/models/shared/common-commands/grant-resource-read-access-to-user/resource-read-access-granted-to-user.event-handler';
import { ResourcePublished } from '../../../domain/models/shared/common-commands/publish-resource/resource-published.event';
import {
    IQueryRepositoryProvider,
    QUERY_REPOSITORY_PROVIDER_TOKEN,
    ResourcePublishedEventHandler,
} from '../../../domain/models/shared/common-commands/publish-resource/resource-published.event-handler';
import {
    AddLyricsForSong,
    AddLyricsForSongCommandHandler,
    CreateSong,
    CreateSongCommandHandler,
    LyricsAddedForSong,
    SongCreated,
    SongLyricsTranslated,
    SongTitleTranslated,
    TranslateSongLyrics,
    TranslateSongLyricsCommandHandler,
    TranslateSongTitle,
    TranslateSongTitleCommandHandler,
} from '../../../domain/models/song/commands';
import { SONG_QUERY_REPOSITORY_TOKEN } from '../../../domain/models/song/queries/song-query-repository.interface';
import { ArangoSongQueryRepository } from '../../../domain/models/song/repositories/arango-song-query-repository';
import { Song } from '../../../domain/models/song/song.entity';
import {
    CreatePoint,
    CreatePointCommandHandler,
} from '../../../domain/models/spatial-feature/point/commands';
import { Point } from '../../../domain/models/spatial-feature/point/entities/point.entity';
import { SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN } from '../../../domain/models/spatial-feature/queries/spatial-feature-query-repository.interface';
import { ArangoSpatialFeatureQueryRepository } from '../../../domain/models/spatial-feature/repositories/arango-spatial-feature-query-repository';
import {
    CreateTag,
    CreateTagCommandHandler,
    RelabelTag,
    RelabelTagCommandHandler,
    TagResourceOrNote,
    TagResourceOrNoteCommandHandler,
} from '../../../domain/models/tag/commands';
import { TagCreated } from '../../../domain/models/tag/commands/create-tag/tag-created.event';
import { ResourceOrNoteTagged } from '../../../domain/models/tag/commands/tag-resource-or-note/resource-or-note-tagged.event';
import { ArangoTagQueryRepository } from '../../../domain/models/tag/repositories/arango-tag-query-repository';
import { TAG_QUERY_REPOSITORY_PROVIDER_TOKEN } from '../../../domain/models/tag/repositories/tag-query-repository.interface';
import {
    AddAudioForTerm,
    AddAudioForTermCommandHandler,
    AudioAddedForTerm,
    CreatePromptTerm,
    CreatePromptTermCommandHandler,
    CreateTerm,
    CreateTermCommandHandler,
    ElicitTermFromPrompt,
    ElicitTermFromPromptCommandHandler,
    PromptTermCreated,
    TermCreated,
    TermElicitedFromPrompt,
    TermElicitedFromPromptEventHandler,
    TermTranslated,
    TranslateTerm,
    TranslateTermCommandHandler,
} from '../../../domain/models/term/commands';
import { AudioAddedForTermEventHandler } from '../../../domain/models/term/commands/add-audio-for-term/audio-added-for-term.event-handler';
import { PromptTermCreatedEventHandler } from '../../../domain/models/term/commands/create-prompt-term/prompt-term-created.event-handler';
import { TermCreatedEventHandler } from '../../../domain/models/term/commands/create-term/term-created.event-handler';
import { TermTranslatedEventHandler } from '../../../domain/models/term/commands/translate-term/term-translated.event-handler';
import { Term } from '../../../domain/models/term/entities/term.entity';
import {
    ITermQueryRepository,
    TERM_QUERY_REPOSITORY_TOKEN,
} from '../../../domain/models/term/queries';
import { ArangoQueryRepositoryProvider } from '../../../domain/models/term/repositories/arango-query-repository-provider';
import { ArangoTermQueryRepository } from '../../../domain/models/term/repositories/arango-term-query-repository';
import {
    ContributorCreated,
    CreateContributor,
    CreateContributorCommandHandler,
} from '../../../domain/models/user-management/contributor';
import {
    CreateGroup,
    CreateGroupCommandHandler,
} from '../../../domain/models/user-management/group/commands';
import { AddUserToGroup } from '../../../domain/models/user-management/group/commands/add-user-to-group/add-user-to-group.command';
import { AddUserToGroupCommandHandler } from '../../../domain/models/user-management/group/commands/add-user-to-group/add-user-to-group.command-handler';
import { GrantUserRole } from '../../../domain/models/user-management/user/commands/grant-user-role/grant-user-role.command';
import { GrantUserRoleCommandHandler } from '../../../domain/models/user-management/user/commands/grant-user-role/grant-user-role.command-handler';
import { RegisterUser } from '../../../domain/models/user-management/user/commands/register-user/register-user.command';
import { RegisterUserCommandHandler } from '../../../domain/models/user-management/user/commands/register-user/register-user.command-handler';
import { CoscradUserWithGroups } from '../../../domain/models/user-management/user/entities/user/coscrad-user-with-groups';
import {
    AddTermToVocabularyList,
    AddTermToVocabularyListCommandHandler,
    AnalyzeTermInVocabularyList,
    AnalyzeTermInVocabularyListCommandHandler,
    CreateVocabularyList,
    CreateVocabularyListCommandHandler,
    EntriesImportedToVocabularyList,
    ImportEntriesToVocabularyList,
    ImportEntriesToVocabularyListCommandHandler,
    RegisterVocabularyListFilterProperty,
    RegisterVocabularyListFilterPropertyCommandHandler,
    TermAddedToVocabularyList,
    TermInVocabularyListAnalyzed,
    TranslateVocabularyListName,
    TranslateVocabularyListNameCommandHandler,
    VocabularyListCreated,
    VocabularyListCreatedEventHandler,
    VocabularyListFilterPropertyRegistered,
} from '../../../domain/models/vocabulary-list/commands';
import { VocabularyListNameTranslated } from '../../../domain/models/vocabulary-list/commands/translate-vocabulary-list-name/vocabulary-list-name-translated.event';
import { VocabularyList } from '../../../domain/models/vocabulary-list/entities/vocabulary-list.entity';
import {
    IVocabularyListQueryRepository,
    VOCABULARY_LIST_QUERY_REPOSITORY_TOKEN,
} from '../../../domain/models/vocabulary-list/queries';
import { ArangoVocabularyListQueryRepository } from '../../../domain/models/vocabulary-list/repositories';
import { IRepositoryProvider } from '../../../domain/repositories/interfaces/repository-provider.interface';
import { AudioItemQueryService } from '../../../domain/services/query-services/audio-item-query.service';
import { BibliographicCitationQueryService } from '../../../domain/services/query-services/bibliographic-citation-query.service';
import { CoscradUserGroupQueryService } from '../../../domain/services/query-services/coscrad-user-group-query.service';
import { CoscradUserQueryService } from '../../../domain/services/query-services/coscrad-user-query.service';
import { EdgeConnectionQueryService } from '../../../domain/services/query-services/edge-connection-query.service';
import { PlaylistQueryService } from '../../../domain/services/query-services/playlist-query.service';
import { SongQueryService } from '../../../domain/services/query-services/song-query.service';
import { SpatialFeatureQueryService } from '../../../domain/services/query-services/spatial-feature-query.service';
import { TagQueryService } from '../../../domain/services/query-services/tag-query.service';
import { TermQueryService } from '../../../domain/services/query-services/term-query.service';
import { VideoQueryService } from '../../../domain/services/query-services/video-query.service';
import { VocabularyListQueryService } from '../../../domain/services/query-services/vocabulary-list-query.service';
import { InternalError } from '../../../lib/errors/InternalError';
import { IdManagementService } from '../../../lib/id-generation/id-management.service';
import { MockIdManagementService } from '../../../lib/id-generation/mock-id-management.service';
import { CoscradNLPModule } from '../../../lib/nlp';
import { Ctor } from '../../../lib/types/Ctor';
import { REPOSITORY_PROVIDER_TOKEN } from '../../../persistence/constants/persistenceConstants';
import { ArangoConnectionProvider } from '../../../persistence/database/arango-connection.provider';
import { ArangoDatabaseProvider } from '../../../persistence/database/database.provider';
import { ArangoEventRepository } from '../../../persistence/repositories/arango-event-repository';
import { ArangoIdRepository } from '../../../persistence/repositories/arango-id-repository';
import { ArangoRepositoryProvider } from '../../../persistence/repositories/arango-repository.provider';
import TestRepositoryProvider from '../../../persistence/repositories/__tests__/TestRepositoryProvider';
import { BibliographicCitationViewModel } from '../../../queries/buildViewModelForResource/viewModels/bibliographic-citation/bibliographic-citation.view-model';
import { DigitalTextQueryService } from '../../../queries/digital-text';
import { NoteViewModel } from '../../../queries/edgeConnectionViewModels/note.view-model';
import { DTO } from '../../../types/DTO';
import { DynamicDataTypeFinderService, DynamicDataTypeModule } from '../../../validation';
import buildConfigFilePath from '../../config/buildConfigFilePath';
import { Environment } from '../../config/constants/environment';
import { EnvironmentVariables } from '../../config/env.validation';
import buildMockConfigServiceSpec from '../../config/__tests__/utilities/buildMockConfigService';
import { AdminController } from '../admin.controller';
import { CategoryController } from '../category.controller';
import { ArangoBulkJobRepository } from '../command/bulk-imports/arango-bulk-job-repository';
import {
    BULK_JOB_REPOSITORY_INJECTION_TOKEN,
    IBulkJobRepository,
} from '../command/bulk-imports/bulk-job-repository.interface';
import { CommandExecutionService } from '../command/command-execution.service';
import { AdminJwtGuard, CommandController } from '../command/command.controller';
import { CommandInfoService } from '../command/services/command-info-service';
import { CoscradUserGroupController } from '../coscrad-user-group.controller';
import { CoscradUserController } from '../coscrad-user.controller';
import { EdgeConnectionController } from '../edge-connection.controller';
import { IdGenerationController } from '../id-generation/id-generation.controller';
import { BibliographicCitationController } from '../resources/bibliographic-citation.controller';
import { DigitalTextQueryController } from '../resources/digital-text.controller';
import { PhotographController } from '../resources/photograph.controller';
import { PlaylistController } from '../resources/playlist.controller';
import { ResourceDescriptionController } from '../resources/resource-description.controller';
import { SongController } from '../resources/song.controller';
import { SpatialFeatureController } from '../resources/spatial-feature.controller';
import { TermController } from '../resources/term.controller';
import { VocabularyListController } from '../resources/vocabulary-list.controller';
import { TagController } from '../tag.controller';

type CreateTestModuleOptions = {
    shouldMockIdGenerator: boolean;
    testUserWithGroups?: CoscradUserWithGroups;
};

// If not specified, there will be no test user attached to requests
const optionDefaults = { shouldMockIdGenerator: false };

export const buildAllDataClassProviders = () =>
    [
        // Classes with dynamic union data types
        // Bibliographic Citations
        BibliographicCitationDataUnion,
        BibliographicCitationViewModel,
        CourtCaseBibliographicCitationData,
        JournalArticleBibliographicCitationData,
        BookBibliographicCitationData,
        // Edge Connections
        EdgeConnection,
        EdgeConnectionMember,
        NoteViewModel,
        ConnectResourcesWithNote,
        CreateNoteAboutResource,
        TranslateNote,
        AddAudioForNote,
        // Context Union
        EdgeConnectionContextUnion,
        GeneralContext,
        PageRangeContext,
        TimeRangeContext,
        TextFieldContext,
        PointContext,
        FreeMultilineContext,
        // Events
        CoscradEventUnion,
        ResourceReadAccessGrantedToUser,
        DigitalTextCreated,
        PageAddedToDigitalText,
        CoverPhotographAddedForDigitalText,
        AudioAddedForDigitalTextTitle,
        ContentAddedToDigitalTextPage,
        DigitalTextPageContentTranslated,
        DigitalTextTitleTranslated,
        PagesImportedToDigitalText,
        AudioAddedForDigitalTextPage,
        PhotographAddedToDigitalTextPage,
        SongCreated,
        NoteAboutResourceCreated,
        NoteTranslated,
        AudioAddedForNote,
        SongTitleTranslated,
        LyricsAddedForSong,
        SongLyricsTranslated,
        ResourcePublished,
        ResourceUnpublished,
        TagCreated,
        ResourceOrNoteTagged,
        TermCreated,
        TermTranslated,
        PromptTermCreated,
        AudioAddedForTerm,
        TermElicitedFromPrompt,
        VocabularyListCreated,
        VocabularyListNameTranslated,
        VocabularyListFilterPropertyRegistered,
        TermAddedToVocabularyList,
        TermInVocabularyListAnalyzed,
        PhotographCreated,
        EntriesImportedToVocabularyList,
        ContributorCreated,
        PlaylistCreated,
        PlaylistNameTranslated,
        AudioItemAddedToPlaylist,
        AudioItemsImportedToPlaylist,
        AudioItemCreated,
        AudioItemNameTranslated,
        VideoCreated,
        VideoNameTranslated,
        TranscriptCreated,
        ParticipantAddedToTranscript,
        LineItemAddedToTranscript,
        LineItemTranslated,
        LineItemsImportedToTranscript,
        TranslationsImportedForTranscript,
        ResourcesConnectedWithNote,
        // Aggregate Root Domain Models
        DigitalText,
        Song,
        Term,
        VocabularyList,
        Playlist,
        AudioItem,
        Video,
        Point,
        GeospatialMap,
    ].map((ctor: Ctor<unknown>) => ({
        provide: ctor,
        useValue: ctor,
    }));

const dataClassProviders = buildAllDataClassProviders();

/**
 * @deprecated This legacy test setup helper is no longer necessary. It was a
 * nightmare to maintain, and also gave us false confidence by mocking
 * bypassing modules. While `e2e` tests are more important for the latter point,
 * the maintenance issue is real.
 *
 * Use the lower level `Test` module from `NestJS` to set up command and event handler
 * and query tests.
 *
 * See `literal-translation-of-term-provided.event-handler.integration.spec.ts` or
 * `provide-literal-translation-of-term.command.integration.spec.ts` for examples.
 *
 * We will not bother to refactor existing uses in tests except when we have a
 * productive reason to touch said test files.
 */
export default async (
    configOverrides: Partial<DTO<EnvironmentVariables>>,
    userOptions: Partial<CreateTestModuleOptions> = optionDefaults
) => {
    const { shouldMockIdGenerator, testUserWithGroups } = {
        ...optionDefaults,
        ...userOptions,
    };

    // shouldn't we just call this on the data finder service when we initialize the test module?
    bootstrapDynamicTypes(dataClassProviders);

    const testModule = await Test.createTestingModule({
        imports: [
            CommandModule,
            PassportModule.register({ defaultStrategy: 'jwt' }),
            DynamicDataTypeModule,
            EventModule,
            CoscradNLPModule,
        ],
        providers: [
            CommandInfoService,
            {
                provide: ConfigService,
                useFactory: () =>
                    buildMockConfigServiceSpec(
                        configOverrides,
                        buildConfigFilePath(Environment.test)
                    ),
            },
            {
                provide: EVENT_PUBLISHER_TOKEN,
                useValue: new SyncInMemoryEventPublisher(new ConsoleCoscradCliLogger()),
            },
            {
                provide: ArangoConnectionProvider,
                useFactory: async (configService: ConfigService) => {
                    const provider = new ArangoConnectionProvider(configService);

                    await provider.initialize();

                    return provider;
                },
                inject: [ConfigService],
            },
            {
                provide: CoscradEventFactory,
                useFactory: (dynamicDataTypeFinderService: DynamicDataTypeFinderService) =>
                    new CoscradEventFactory(dynamicDataTypeFinderService),
                inject: [DynamicDataTypeFinderService],
            },
            {
                provide: ArangoEventRepository,
                useFactory: (
                    arangoConnectionProvider: ArangoConnectionProvider,
                    coscradEventFactory: CoscradEventFactory
                ) =>
                    new ArangoEventRepository(
                        new ArangoDatabaseProvider(arangoConnectionProvider),
                        coscradEventFactory
                    ),
                inject: [ArangoConnectionProvider, CoscradEventFactory],
            },
            {
                provide: REPOSITORY_PROVIDER_TOKEN,
                useFactory: (
                    arangoConnectionProvider: ArangoConnectionProvider,
                    coscradEventFactory: CoscradEventFactory,
                    dynamicDataTypeFinderService: DynamicDataTypeFinderService
                ) => {
                    return new ArangoRepositoryProvider(
                        new ArangoDatabaseProvider(arangoConnectionProvider),
                        coscradEventFactory,
                        dynamicDataTypeFinderService
                    );
                },
                inject: [
                    ArangoConnectionProvider,
                    CoscradEventFactory,
                    DynamicDataTypeFinderService,
                ],
            },
            {
                provide: BULK_JOB_REPOSITORY_INJECTION_TOKEN,
                useFactory: (connectionProvider: ArangoConnectionProvider) => {
                    return new ArangoBulkJobRepository(connectionProvider);
                },
                inject: [ArangoConnectionProvider],
            },
            {
                provide: CommandExecutionService,
                useFactory: (
                    commandHandlerService: CommandHandlerService,
                    bulkJobRepo: IBulkJobRepository,
                    idManager: IIdManager
                ) => new CommandExecutionService(commandHandlerService, bulkJobRepo, idManager),
                inject: [
                    CommandHandlerService,
                    BULK_JOB_REPOSITORY_INJECTION_TOKEN,
                    ID_MANAGER_TOKEN,
                ],
            },
            {
                provide: EdgeConnectionQueryService,
                useFactory: (
                    noteRepository: ArangoNoteQueryRepository,
                    commandInfoService: CommandInfoService,
                    configService: ConfigService
                ) =>
                    new EdgeConnectionQueryService(
                        noteRepository,
                        commandInfoService,
                        configService
                    ),
                inject: [NOTE_QUERY_REPOSITORY_PROVIDER_TOKEN, CommandInfoService, ConfigService],
            },
            {
                provide: TagQueryService,
                useFactory: (
                    repositoryProvider: ArangoRepositoryProvider,
                    commandInfoService: CommandInfoService
                ) => new TagQueryService(repositoryProvider, commandInfoService),
                inject: [REPOSITORY_PROVIDER_TOKEN, CommandInfoService],
            },
            {
                provide: MediaItemQueryService,
                useFactory: (
                    repositoryProvider: ArangoRepositoryProvider,
                    arangoConnectionProvider: ArangoConnectionProvider,
                    commandInfoService: CommandInfoService,
                    configService: ConfigService
                ) =>
                    new MediaItemQueryService(
                        repositoryProvider,
                        new ArangoDatabaseProvider(arangoConnectionProvider),
                        commandInfoService,
                        configService
                    ),
                inject: [
                    REPOSITORY_PROVIDER_TOKEN,
                    ArangoConnectionProvider,
                    CommandInfoService,
                    ConfigService,
                ],
            },
            {
                provide: SongQueryService,
                useFactory: (
                    arangoSongQueryRepository: ArangoSongQueryRepository,
                    commandInfoService: CommandInfoService,
                    configService: ConfigService
                ) =>
                    new SongQueryService(
                        arangoSongQueryRepository,
                        commandInfoService,
                        configService
                    ),
                inject: [SONG_QUERY_REPOSITORY_TOKEN, CommandInfoService, ConfigService],
            },
            {
                provide: AUDIO_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoAudioItemQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: VIDEO_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoVideoQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: TERM_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoTermQueryRepository(
                        arangoConnectionProvider,
                        new ConsoleCoscradCliLogger()
                    ),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: VIDEO_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoVideoQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: VOCABULARY_LIST_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoVocabularyListQueryRepository(
                        arangoConnectionProvider,
                        new ConsoleCoscradCliLogger()
                    ),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: PHOTOGRAPH_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoPhotographQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoSpatialFeatureQueryRepository(
                        arangoConnectionProvider,
                        new ConsoleCoscradCliLogger()
                    ),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: PLAYLIST_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoPlaylistQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: SONG_QUERY_REPOSITORY_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoSongQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: DIGITAL_TEXT_QUERY_REPOSITORY_PROVIDER_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoDigitalTextQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: TAG_QUERY_REPOSITORY_PROVIDER_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoTagQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: NOTE_QUERY_REPOSITORY_PROVIDER_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    new ArangoNoteQueryRepository(arangoConnectionProvider),
                inject: [ArangoConnectionProvider],
            },
            {
                //  TODO use a more extensible pattern
                provide: QUERY_REPOSITORY_PROVIDER_TOKEN,
                useFactory: (
                    photographQueryRespository: ArangoPhotographQueryRepository,
                    termQueryRepository: ArangoTermQueryRepository,
                    audioItemQueryRepository: ArangoAudioItemQueryRepository,
                    videoQueryRepository: ArangoVideoQueryRepository,
                    vocabularyListQueryRepository: ArangoVocabularyListQueryRepository,
                    playlistQueryRepository: ArangoPlaylistQueryRepository,
                    songQueryRepository: ArangoSongQueryRepository,
                    digitalTextQueryRepository: ArangoDigitalTextQueryRepository,
                    spatialFeatureQueryRepository: ArangoSpatialFeatureQueryRepository,
                    tagQueryRepository: ArangoTagQueryRepository,
                    noteQueryRepository: ArangoNoteQueryRepository
                ): IQueryRepositoryProvider => {
                    return new ArangoQueryRepositoryProvider(
                        photographQueryRespository,
                        termQueryRepository,
                        audioItemQueryRepository,
                        videoQueryRepository,
                        vocabularyListQueryRepository,
                        playlistQueryRepository,
                        songQueryRepository,
                        digitalTextQueryRepository,
                        spatialFeatureQueryRepository,
                        tagQueryRepository,
                        noteQueryRepository
                    );
                },
                inject: [
                    PHOTOGRAPH_QUERY_REPOSITORY_TOKEN,
                    TERM_QUERY_REPOSITORY_TOKEN,
                    AUDIO_QUERY_REPOSITORY_TOKEN,
                    VIDEO_QUERY_REPOSITORY_TOKEN,
                    VOCABULARY_LIST_QUERY_REPOSITORY_TOKEN,
                    PLAYLIST_QUERY_REPOSITORY_TOKEN,
                    SONG_QUERY_REPOSITORY_TOKEN,
                    DIGITAL_TEXT_QUERY_REPOSITORY_PROVIDER_TOKEN,
                    SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN,
                    TAG_QUERY_REPOSITORY_PROVIDER_TOKEN,
                    NOTE_QUERY_REPOSITORY_PROVIDER_TOKEN,
                ],
            },
            {
                provide: TermQueryService,
                useFactory: (
                    termQueryRepository: ITermQueryRepository,
                    commandInfoService: CommandInfoService
                ) => new TermQueryService(termQueryRepository, commandInfoService),
                inject: [TERM_QUERY_REPOSITORY_TOKEN, CommandInfoService],
            },
            {
                provide: VocabularyListQueryService,
                useFactory: (
                    vocabularyListQueryRepository: IVocabularyListQueryRepository,
                    commandInfoService: CommandInfoService
                ) =>
                    new VocabularyListQueryService(
                        vocabularyListQueryRepository,
                        commandInfoService
                    ),
                inject: [VOCABULARY_LIST_QUERY_REPOSITORY_TOKEN, CommandInfoService],
            },
            {
                provide: AudioItemQueryService,
                useFactory: (
                    domainRepoProvider: IRepositoryProvider,
                    queryRepo: IAudioItemQueryRepository,
                    commandInfoService: CommandInfoService,
                    configService: ConfigService
                ) =>
                    new AudioItemQueryService(
                        domainRepoProvider,
                        queryRepo,
                        commandInfoService,
                        configService
                    ),
                inject: [
                    REPOSITORY_PROVIDER_TOKEN,
                    AUDIO_QUERY_REPOSITORY_TOKEN,
                    CommandInfoService,
                    ConfigService,
                ],
            },
            {
                provide: VideoQueryService,
                useFactory: (
                    repositoryProvider: ArangoRepositoryProvider,
                    commandInfoService: CommandInfoService
                ) => new VideoQueryService(repositoryProvider, commandInfoService),
                inject: [REPOSITORY_PROVIDER_TOKEN, CommandInfoService, ConfigService],
            },
            {
                provide: PhotographQueryService,
                useFactory: (
                    photographQueryRepository: IPhotographQueryRepository,
                    commandInfoService: CommandInfoService,
                    configService: ConfigService
                ) =>
                    new PhotographQueryService(
                        photographQueryRepository,
                        commandInfoService,
                        configService
                    ),
                inject: [PHOTOGRAPH_QUERY_REPOSITORY_TOKEN, CommandInfoService, ConfigService],
            },
            {
                provide: SpatialFeatureQueryService,
                useFactory: (
                    queryRepository: ArangoSpatialFeatureQueryRepository,
                    commandInfoService: CommandInfoService
                ) => new SpatialFeatureQueryService(queryRepository, commandInfoService),
                inject: [SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN, CommandInfoService],
            },
            {
                provide: BibliographicCitationQueryService,
                useFactory: (
                    repositoryProvider: ArangoRepositoryProvider,
                    commandInfoService: CommandInfoService
                ) => new BibliographicCitationQueryService(repositoryProvider, commandInfoService),
                inject: [REPOSITORY_PROVIDER_TOKEN, CommandInfoService],
            },
            {
                provide: PlaylistQueryService,
                useFactory: (
                    repositoryProvider: IQueryRepositoryProvider,
                    commandInfoService: CommandInfoService,
                    configService: ConfigService
                ) =>
                    new PlaylistQueryService(repositoryProvider, commandInfoService, configService),
                inject: [QUERY_REPOSITORY_PROVIDER_TOKEN, CommandInfoService, ConfigService],
            },
            {
                provide: CoscradUserGroupQueryService,
                useFactory: (
                    repositoryProvider: ArangoRepositoryProvider,
                    commandInfoService: CommandInfoService
                ) => new CoscradUserGroupQueryService(repositoryProvider, commandInfoService),
                inject: [REPOSITORY_PROVIDER_TOKEN, CommandInfoService],
            },
            {
                provide: CoscradUserQueryService,
                useFactory: (
                    repositoryProvider: ArangoRepositoryProvider,
                    commandInfoService: CommandInfoService
                ) => new CoscradUserQueryService(repositoryProvider, commandInfoService),
                inject: [REPOSITORY_PROVIDER_TOKEN, CommandInfoService],
            },
            {
                provide: DigitalTextQueryService,
                useFactory: (
                    connectionProvider: ArangoConnectionProvider,
                    commandInfoService: CommandInfoService
                ) =>
                    new DigitalTextQueryService(
                        new ArangoDigitalTextQueryRepository(connectionProvider),
                        commandInfoService
                    ),

                inject: [ArangoConnectionProvider, CommandInfoService],
            },
            {
                provide: ID_MANAGER_TOKEN,
                useFactory: (arangoConnectionProvider: ArangoConnectionProvider) =>
                    shouldMockIdGenerator
                        ? new MockIdManagementService(
                              new ArangoIdRepository(
                                  new ArangoDatabaseProvider(arangoConnectionProvider)
                              )
                          )
                        : new IdManagementService(
                              new ArangoIdRepository(
                                  new ArangoDatabaseProvider(arangoConnectionProvider)
                              )
                          ),
                inject: [ArangoConnectionProvider],
            },
            {
                provide: JwtStrategy,
                useFactory: () => new MockJwtStrategy(testUserWithGroups),
            },
            {
                provide: TestRepositoryProvider,
                useFactory: (
                    arangoConnectionProvider,
                    coscradEventFactory,
                    dynamicDataTypeFinderService
                ) =>
                    new TestRepositoryProvider(
                        new ArangoDatabaseProvider(arangoConnectionProvider),
                        coscradEventFactory,
                        dynamicDataTypeFinderService
                    ),
                inject: [
                    ArangoConnectionProvider,
                    CoscradEventFactory,
                    DynamicDataTypeFinderService,
                ],
            },
            {
                provide: 'MEDIA_ITEM_COMMAND_REPOSITORY_INJECTION_TOKEN',
                useFactory: (repositoryProvider: ArangoRepositoryProvider) =>
                    repositoryProvider.forResource(ResourceType.mediaItem),
                inject: [REPOSITORY_PROVIDER_TOKEN],
            },
            {
                provide: MEDIA_PROBER_TOKEN,
                useValue: new FsMediaProber(),
            },
            {
                provide: MEDIA_MANGAER_INJECTION_TOKEN,
                useFactory: (commandRepository, mediaProber, idManager, commandHandlerService) =>
                    new NodeMediaManagementService(
                        commandRepository,
                        mediaProber,
                        idManager,
                        commandHandlerService
                    ),
                inject: [
                    'MEDIA_ITEM_COMMAND_REPOSITORY_INJECTION_TOKEN',
                    MEDIA_PROBER_TOKEN,
                    ID_MANAGER_TOKEN,
                    CommandHandlerService,
                ],
            },
            ...dataClassProviders,

            /**
             * TODO [https://www.pivotaltracker.com/story/show/182576828]
             *
             * Avoid reduplicate domain module providers here! We should use the real
             * app module to dynamically discover all commands.
             */
            CreateMediaItem,
            CreateMediaItemCommandHandler,
            CreateSong,
            CreateSongCommandHandler,
            AddLyricsForSong,
            AddLyricsForSongCommandHandler,
            CreateBookBibliographicCitation,
            CreateBookBibliographicCitationCommandHandler,
            CreateCourtCaseBibliographicCitation,
            CreateCourtCaseBibliographicCitationCommandHandler,
            CreateJournalArticleBibliographicCitation,
            CreateJournalArticleBibliographicCitationCommandHandler,
            RegisterDigitalRepresentationOfBibliographicCitation,
            RegisterDigitalRepresentationOfBibliographicCitationCommandHandler,
            CreateDigitalText,
            CreateDigitalTextCommandHandler,
            AddPageToDigitalText,
            AddPageToDigitalTextCommandHandler,
            AddPhotographToDigitalTextPage,
            AddPhotographToDigitalTextPageCommandHandler,
            AddCoverPhotographForDigitalText,
            AddCoverPhotographForDigitalTextCommandHandler,
            TranslateDigitalTextPageContent,
            TranslateDigitalTextPageContentCommandHandler,
            TranslateDigitalTextPageContent,
            TranslateDigitalTextTitleCommandHandler,
            ImportAudioItemsToPlaylist,
            ImportPagesToDigitalTextCommandHandler,
            AddAudioForDigitalTextPage,
            AddAudioForDigitalTextPageCommandHandler,
            AddAudioForDigitalTextTitle,
            AddAudioForDigitalTextTitleCommandHandler,
            RegisterUser,
            RegisterUserCommandHandler,
            CreateGroup,
            CreateGroupCommandHandler,
            AddUserToGroup,
            AddUserToGroupCommandHandler,
            GrantUserRole,
            GrantUserRoleCommandHandler,
            GrantResourceReadAccessToUser,
            GrantResourceReadAccessToUserCommandHandler,
            PublishResource,
            PublishResourceCommandHandler,
            UnpublishResource,
            UnpublishResourceCommandHandler,
            CreateTag,
            CreateTagCommandHandler,
            RelabelTag,
            RelabelTagCommandHandler,
            TagResourceOrNote,
            TagResourceOrNoteCommandHandler,
            CreateContributorCommandHandler,
            CreateContributor,
            // Next time try importing the domain module!
            CreateVideo,
            CreateVideoCommandHandler,
            CreateAudioItem,
            CreateAudioItemCommandHandler,
            CreateTranscript,
            CreateTranscriptCommandHandler,
            AddParticipantToTranscript,
            AddParticipantToTranscriptCommandHandler,
            AddLineItemToTranscript,
            AddLineItemtoTranscriptCommandHandler,
            ImportLineItemsToTranscript,
            ImportLineItemsToTranscriptCommandHandler,
            ImportTranslationsForTranscript,
            ImportTranslationsForTranscriptCommandHandler,
            CreatePlayListCommandHandler,
            ImportAudioItemsToPlaylist,
            ImportAudioItemsToPlaylistCommandHandler,
            AddAudioItemToPlaylistCommandHandler,
            TranslatePlaylistNameCommandHandler,
            CreateNoteAboutResourceCommandHandler,
            TranslateNoteCommandHandler,
            AddAudioForNoteCommandHandler,
            ConnectResourcesWithNoteCommandHandler,
            TranslateSongLyrics,
            TranslateSongLyricsCommandHandler,
            TranslateSongTitle,
            TranslateSongTitleCommandHandler,
            CreateTerm,
            CreateTermCommandHandler,
            CreatePromptTerm,
            CreatePromptTermCommandHandler,
            ElicitTermFromPrompt,
            ElicitTermFromPromptCommandHandler,
            TranslateTerm,
            TranslateTermCommandHandler,
            AddAudioForTerm,
            AddAudioForTermCommandHandler,
            CreatePoint,
            CreatePointCommandHandler,
            CreateVocabularyList,
            CreateVocabularyListCommandHandler,
            TranslateLineItem,
            TranslateLineItemCommandHandler,
            TranslateVocabularyListName,
            TranslateVocabularyListNameCommandHandler,
            ImportEntriesToVocabularyList,
            ImportEntriesToVocabularyListCommandHandler,
            RegisterVocabularyListFilterProperty,
            RegisterVocabularyListFilterPropertyCommandHandler,
            AddTermToVocabularyList,
            AddTermToVocabularyListCommandHandler,
            AnalyzeTermInVocabularyList,
            AnalyzeTermInVocabularyListCommandHandler,
            TranslateVideoName,
            TranslateVideoNameCommandHandler,
            TranslateAudioItemName,
            TranslateAudioItemNameCommandHandler,
            AddPageToDigitalText,
            AddPageToDigitalTextCommandHandler,
            AddContentToDigitalTextPage,
            AddContentToDigitalTextPageCommandHandler,
            CreatePhotograph,
            CreatePhotographCommandHandler,
            // Event Handlers
            ResourcePublishedEventHandler,
            ResourceReadAccessGrantedToUserEventHandler,
            TermCreatedEventHandler,
            TermTranslatedEventHandler,
            PromptTermCreatedEventHandler,
            TermElicitedFromPromptEventHandler,
            AudioAddedForTermEventHandler,
            PhotographCreatedEventHandler,
            VocabularyListCreatedEventHandler,
            AudioItemCreatedEventHandler,
            AudioItemNameTranslatedEventHandler,
        ],

        controllers: [
            ResourceDescriptionController,
            EdgeConnectionController,
            TagController,
            MediaItemController,
            SongController,
            TermController,
            VocabularyListController,
            AudioItemController,
            VideoController,
            PhotographController,
            SpatialFeatureController,
            BibliographicCitationController,
            PlaylistController,
            CoscradUserGroupController,
            CategoryController,
            CommandController,
            IdGenerationController,
            CoscradUserController,
            AdminController,
            DigitalTextQueryController,
        ],
    })
        .overrideGuard(OptionalJwtAuthGuard)
        .useValue(new MockJwtAuthGuard(testUserWithGroups, true))
        .overrideGuard(AdminJwtGuard)
        .useValue(new MockJwtAdminAuthGuard(testUserWithGroups))
        .compile()
        .catch((error) => {
            throw new InternalError(error.message);
        });

    await testModule.init();

    return testModule;
};
