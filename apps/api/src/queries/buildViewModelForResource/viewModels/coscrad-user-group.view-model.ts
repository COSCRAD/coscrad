import { ICoscradUserGroupViewModel } from '@coscrad/api-interfaces';
import { NestedDataType, NonEmptyString } from '@coscrad/data-types';
import { CoscradUserGroup } from '../../../domain/models/user-management/group/entities/coscrad-user-group.entity';
import { CoscradUser } from '../../../domain/models/user-management/user/entities/user/coscrad-user.entity';
import { BaseViewModel } from './base.view-model';
import { CoscradUserViewModel } from './coscrad-user.view-model';

export class CoscradUserGroupViewModel extends BaseViewModel implements ICoscradUserGroupViewModel {
    @NonEmptyString({
        label: 'label',
        description: 'the name of the group',
    })
    readonly label: string;

    @NestedDataType(CoscradUserViewModel, {
        isArray: true,
        label: 'users',
        description: 'all users that are in this group',
    })
    readonly users: CoscradUserViewModel[];

    @NonEmptyString({
        label: 'description',
        description:
            'a summary of the significance of this user group (what its members have in common)',
    })
    readonly description: string;

    constructor(userGroup: CoscradUserGroup, allUsers: CoscradUser[]) {
        super(userGroup);

        const { label, userIds, description } = userGroup;

        this.label = label;

        this.description = description;

        this.users = allUsers.reduce(
            (accumulatedUsers: CoscradUserViewModel[], user) =>
                !userIds.includes(user.id)
                    ? accumulatedUsers
                    : // clone the instance to avoid side-effects
                      [...accumulatedUsers, new CoscradUserViewModel(user)],
            []
        );
    }
}
