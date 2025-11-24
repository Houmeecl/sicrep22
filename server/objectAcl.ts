/**
 * Object Storage ACL System for SICREP
 * Based on Replit Object Storage blueprint
 */
import { File } from "@google-cloud/storage";

const ACL_POLICY_METADATA_KEY = "custom:aclPolicy";

// Access group types for SICREP
export enum ObjectAccessGroupType {
  PROVIDER = "PROVIDER",       // Provider organization members
  ROLE_LIST = "ROLE_LIST",     // Specific roles (e.g., SICREP_ADMIN, MINING_ADMIN)
  CERTIFICATION = "CERTIFICATION" // Users associated with a certification
}

export interface ObjectAccessGroup {
  type: ObjectAccessGroupType;
  id: string; // provider_id, role name, or certification_id
}

export enum ObjectPermission {
  READ = "read",
  WRITE = "write",
}

export interface ObjectAclRule {
  group: ObjectAccessGroup;
  permission: ObjectPermission;
}

export interface ObjectAclPolicy {
  owner: string; // user_id
  visibility: "public" | "private";
  aclRules?: Array<ObjectAclRule>;
}

function isPermissionAllowed(
  requested: ObjectPermission,
  granted: ObjectPermission,
): boolean {
  if (requested === ObjectPermission.READ) {
    return [ObjectPermission.READ, ObjectPermission.WRITE].includes(granted);
  }
  return granted === ObjectPermission.WRITE;
}

abstract class BaseObjectAccessGroup implements ObjectAccessGroup {
  constructor(
    public readonly type: ObjectAccessGroupType,
    public readonly id: string,
  ) {}

  public abstract hasMember(userId: string): Promise<boolean>;
}

// Provider access group - members of a provider organization
class ProviderAccessGroup extends BaseObjectAccessGroup {
  async hasMember(userId: string): Promise<boolean> {
    // Import storage to check provider membership
    const { storage } = await import('./storage');
    const user = await storage.getUser(userId);
    if (!user) return false;
    
    // For provider access, we check if user's company matches
    return user.companyId === this.id;
  }
}

// Role-based access group
class RoleListAccessGroup extends BaseObjectAccessGroup {
  async hasMember(userId: string): Promise<boolean> {
    const { storage } = await import('./storage');
    const user = await storage.getUser(userId);
    if (!user) return false;
    
    const allowedRoles = this.id.split(',');
    return allowedRoles.includes(user.role);
  }
}

// Certification access group - users involved in a certification
class CertificationAccessGroup extends BaseObjectAccessGroup {
  async hasMember(userId: string): Promise<boolean> {
    const { storage } = await import('./storage');
    const user = await storage.getUser(userId);
    if (!user) return false;
    
    const cert = await storage.getCertification(this.id);
    if (!cert) return false;
    
    // User has access if they created the cert or are assigned to it
    return cert.createdBy === userId || cert.assignedTo === userId;
  }
}

function createObjectAccessGroup(
  group: ObjectAccessGroup,
): BaseObjectAccessGroup {
  switch (group.type) {
    case ObjectAccessGroupType.PROVIDER:
      return new ProviderAccessGroup(group.type, group.id);
    case ObjectAccessGroupType.ROLE_LIST:
      return new RoleListAccessGroup(group.type, group.id);
    case ObjectAccessGroupType.CERTIFICATION:
      return new CertificationAccessGroup(group.type, group.id);
    default:
      throw new Error(`Unknown access group type: ${group.type}`);
  }
}

export async function setObjectAclPolicy(
  objectFile: File,
  aclPolicy: ObjectAclPolicy,
): Promise<void> {
  const [exists] = await objectFile.exists();
  if (!exists) {
    throw new Error(`Object not found: ${objectFile.name}`);
  }

  await objectFile.setMetadata({
    metadata: {
      [ACL_POLICY_METADATA_KEY]: JSON.stringify(aclPolicy),
    },
  });
}

export async function getObjectAclPolicy(
  objectFile: File,
): Promise<ObjectAclPolicy | null> {
  const [metadata] = await objectFile.getMetadata();
  const aclPolicy = metadata?.metadata?.[ACL_POLICY_METADATA_KEY];
  if (!aclPolicy) {
    return null;
  }
  return JSON.parse(aclPolicy as string);
}

export async function canAccessObject({
  userId,
  objectFile,
  requestedPermission,
}: {
  userId?: string;
  objectFile: File;
  requestedPermission: ObjectPermission;
}): Promise<boolean> {
  const aclPolicy = await getObjectAclPolicy(objectFile);
  if (!aclPolicy) {
    // No policy means unrestricted access (for backwards compatibility)
    return true;
  }

  // Public objects are always readable
  if (
    aclPolicy.visibility === "public" &&
    requestedPermission === ObjectPermission.READ
  ) {
    return true;
  }

  // Access control requires user ID
  if (!userId) {
    return false;
  }

  // Owner has full access
  if (aclPolicy.owner === userId) {
    return true;
  }

  // Check ACL rules
  for (const rule of aclPolicy.aclRules || []) {
    const accessGroup = createObjectAccessGroup(rule.group);
    if (
      (await accessGroup.hasMember(userId)) &&
      isPermissionAllowed(requestedPermission, rule.permission)
    ) {
      return true;
    }
  }

  return false;
}
