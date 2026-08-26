export type Token = string | number | symbol

type ParamTokenMetadata = Map<number, Token>
export const INJECT_METADATA_KEY = 'design:paramtoken'

export function Inject(token?: Token) {
    return function (target: Function, propertyKey: string | undefined , parameterIndex: number) {
        const paramType = Reflect.getOwnMetadata('design:paramtypes', target);
        let paramTokenMetadata: ParamTokenMetadata = Reflect.getOwnMetadata(INJECT_METADATA_KEY, target) ?? new Map();

        if (token) {
            paramTokenMetadata.set(parameterIndex, token)
        } else if (paramType) {
            paramTokenMetadata.set(parameterIndex, paramType)
        }

        Reflect.defineMetadata(INJECT_METADATA_KEY, paramTokenMetadata, target);
    }
}