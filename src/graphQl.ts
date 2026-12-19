import { GraphQLBoolean, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql"
import { graphQLUserType } from "./app/user/graphQl/user.type"
import { createHandler } from 'graphql-http/lib/use/express';
import { graphQlResolver } from "./app/user/graphQl/user.resolve";
import { GraphQLID } from "graphql";
import { addPostResolver } from "./app/post/GraphQl/post.resolver";
import { graphQlPostResponse } from "./app/post/GraphQl/post.types";

const query=new GraphQLObjectType({
    name:"RootQuery",
    fields:{
        user:{
            
            
            type:graphQLUserType,
            args:{id:{type:GraphQLID}},
        resolve:graphQlResolver
    
    
    
    },




    }
})



const mutation=new GraphQLObjectType({
    name:"RootMutation",
    fields:{
        addPost:{
            resolve:addPostResolver,
            args:{content:{type:new GraphQLNonNull(GraphQLString)},allowsComments:{type:GraphQLBoolean},},
            type:graphQlPostResponse
        },
        updatePost:{

                        resolve:()=>{

            },
            args:{},
            type:graphQlPostResponse
        }
    }
})

const schema=new GraphQLSchema({
   query:query ,
   mutation:mutation
})



export const handler=createHandler({schema:schema,
    
    context:(req:any)=>{

        
   const cookieHeader = req.headers.cookie ?? "";

    const accessToken = cookieHeader
      .split(";")
      .map((item: string) => item.trim())
      .find((item: string) => item.startsWith("access_token="))
      ?.slice("access_token=".length);
            
    return{
          auth: {
        accessToken: accessToken ?? null,
      }
    }
}})
