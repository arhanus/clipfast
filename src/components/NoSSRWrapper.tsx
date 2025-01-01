import dynamic from 'next/dynamic'
import {Fragment, PropsWithChildren} from 'react' 
const NoSSRWrapper = (props: PropsWithChildren) => ( 
    <Fragment>{props.children}</Fragment> 
) 
export default dynamic(() => Promise.resolve(NoSSRWrapper), { 
    ssr: false 
})