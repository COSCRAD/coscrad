import { IMediaItemViewModel, ResourceType } from '@coscrad/api-interfaces';
import {
    ExternalEnum,
    MIMEType,
    NestedDataType,
    NonNegativeFiniteNumber,
} from '@coscrad/data-types';
import { isNonEmptyObject } from '@coscrad/validation-constraints';
import { BaseViewModel } from '../../../../queries/buildViewModelForResource/viewModels/base.view-model';
import { MediaItemDimensions } from '../entities/media-item-dimensions';
import { MediaItem } from '../entities/media-item.entity';

/**
 * Note that we build the `url` dynamically in the query service as we need the
 * config to get the base url.
 */
export class MediaItemViewModel extends BaseViewModel implements Omit<IMediaItemViewModel, 'url'> {
    public readonly type = ResourceType.mediaItem;

    @ExternalEnum(
        {
            labelsAndValues: Object.entries(MIMEType).map(([label, value]) => ({ label, value })),
            enumLabel: 'MIME type',
            enumName: 'MIMEType',
        },
        {
            label: 'MIME type',
            description: 'technical specification of the format of the media item',
        }
    )
    readonly mimeType: MIMEType;

    @NonNegativeFiniteNumber({
        label: 'length (ms)',
        description: 'length of the media item in milliseconds',
        isOptional: true,
    })
    readonly lengthMilliseconds: number;

    @NestedDataType(MediaItemDimensions, {
        label: 'dimensions',
        description: 'the width and height of the media item',
        isOptional: true,
    })
    readonly dimensions: { heightPx: number; widthPx: number };

    readonly filepath: string;

    constructor(mediaItem: MediaItem) {
        const { mimeType, lengthMilliseconds, dimensions } = mediaItem;

        super(mediaItem);

        this.mimeType = mimeType;

        this.lengthMilliseconds = lengthMilliseconds;

        if (isNonEmptyObject(dimensions)) {
            this.dimensions = {
                heightPx: dimensions.heightPx,
                widthPx: dimensions.widthPx,
            };
        }

        // Note that we remove this before returning query results for security
        this.filepath = mediaItem.getFilePath();
    }
}
