import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar';

export function AvatarGrouping() {
  return (
    <AvatarGroup className='grayscale'>
      <Avatar size='sm'>
        <AvatarImage src='https://github.com/shadcn.png' alt='@shadcn' />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>
      <Avatar size='sm'>
        <AvatarImage src='https://github.com/maxleiter.png' alt='@maxleiter' />
        <AvatarFallback>LR</AvatarFallback>
      </Avatar>
      <Avatar size='sm'>
        <AvatarImage
          src='https://github.com/evilrabbit.png'
          alt='@evilrabbit'
        />
        <AvatarFallback>ER</AvatarFallback>
      </Avatar>
    </AvatarGroup>
  );
}
