import { ICoscradUserViewModel } from '@coscrad/api-interfaces';
import { CoscradUserRole, ExternalEnum, NestedDataType, NonEmptyString } from '@coscrad/data-types';
import { CoscradUserProfile } from '../../../domain/models/user-management/user/entities/user/coscrad-user-profile.entity';
import { CoscradUser } from '../../../domain/models/user-management/user/entities/user/coscrad-user.entity';
import { BaseViewModel } from './base.view-model';

export class CoscradUserViewModel extends BaseViewModel implements ICoscradUserViewModel {
    @NestedDataType(CoscradUserProfile, {
        isOptional: true,
        label: 'profile',
        description: "the user's profile information",
    })
    readonly profile: CoscradUserProfile;

    @NonEmptyString({
        label: 'username',
        description: 'a human-readable identifier for this user',
    })
    readonly username: string;

    @ExternalEnum(
        {
            enumName: 'CoscradUserRole',
            enumLabel: 'user role',
            labelsAndValues: [
                {
                    label: 'project admin',
                    value: CoscradUserRole.projectAdmin,
                },
                {
                    label: 'system admin',
                    value: CoscradUserRole.superAdmin,
                },
                {
                    label: 'viewer',
                    value: CoscradUserRole.viewer,
                },
            ],
        },
        {
            isArray: true,
            label: 'roles',
            description:
                "the user's roles, which grant privileges to perform certain read \\ write actions",
            // i.e., can be empty
            isOptional: true,
        }
    )
    readonly roles: CoscradUserRole[];

    constructor(user: CoscradUser) {
        super(user);

        const { profile, username, roles } = user;

        this.profile = new CoscradUserProfile(profile);

        this.username = username;

        // Roles is a `string[]`, so shallow-clone is sufficient to avoid side-effects
        this.roles = [...roles];
    }
}
